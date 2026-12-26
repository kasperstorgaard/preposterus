//! Spike: a display list in page points (top-left origin, y down) to PDF bytes.

use std::sync::Arc;

use krilla::blend::BlendMode;
use krilla::color::rgb;
use krilla::geom::{PathBuilder, Point, Rect, Size, Transform};
use krilla::image::Image;
use krilla::num::NormalizedF32;
use krilla::page::PageSettings;
use krilla::paint::{Fill, LinearGradient, Paint, SpreadMethod, Stop};
use krilla::surface::Surface;
use krilla::text::{Font, GlyphId, KrillaGlyph, Tag};
use krilla::Document;
use serde::Deserialize;
use wasm_bindgen::prelude::*;

#[derive(Deserialize)]
struct DisplayList {
    width: f32,
    height: f32,
    items: Vec<Item>,
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
enum Item {
    /// One shaped run on one baseline.
    Glyphs {
        font: usize,
        size: f32,
        y: f32,
        color: [u8; 3],
        text: String,
        glyphs: Vec<Glyph>,
    },
    Image {
        image: usize,
        x: f32,
        y: f32,
        w: f32,
        h: f32,
    },
    Rect {
        x: f32,
        y: f32,
        w: f32,
        h: f32,
        color: [u8; 3],
    },
    /// A rect filled with a vertical or angled linear gradient.
    Gradient {
        x: f32,
        y: f32,
        w: f32,
        h: f32,
        from: [f32; 2],
        to: [f32; 2],
        stops: Vec<GradientStop>,
    },
    /// Composited as one isolated group with a multiply blend.
    Multiply { items: Vec<Item> },
}

#[derive(Deserialize)]
struct Glyph {
    id: u32,
    x: f32,
    y: f32,
    advance: f32,
    /// UTF-8 byte range of the glyph's cluster in the run's text.
    start: usize,
    end: usize,
}

#[derive(Deserialize)]
struct GradientStop {
    offset: f32,
    color: [u8; 3],
    opacity: f32,
}

/// Holds the fonts and images a display list refers to by index.
#[wasm_bindgen]
#[derive(Default)]
pub struct Exporter {
    fonts: Vec<Font>,
    images: Vec<Image>,
}

#[wasm_bindgen]
impl Exporter {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Exporter {
        console_error_panic_hook::set_once();
        Exporter::default()
    }

    /// `axes` is like "wght=900,wdth=150". Empty means the default instance.
    pub fn add_font(&mut self, data: Vec<u8>, axes: &str) -> Result<usize, JsError> {
        let coords = axes
            .split(',')
            .filter(|s| !s.is_empty())
            .map(|s| {
                let (tag, value) = s.split_once('=')?;
                Some((Tag::try_from_str(tag)?, value.parse::<f32>().ok()?))
            })
            .collect::<Option<Vec<_>>>()
            .ok_or_else(|| JsError::new("bad axes"))?;
        let font = Font::new_variable(Arc::new(data).into(), 0, &coords)
            .ok_or_else(|| JsError::new("unreadable font"))?;
        self.fonts.push(font);
        Ok(self.fonts.len() - 1)
    }

    pub fn add_jpeg(&mut self, data: Vec<u8>) -> Result<usize, JsError> {
        let image = Image::from_jpeg(Arc::new(data).into(), true).map_err(|e| JsError::new(&e))?;
        self.images.push(image);
        Ok(self.images.len() - 1)
    }

    pub fn export(&self, display_list: &str) -> Result<Vec<u8>, JsError> {
        let list: DisplayList =
            serde_json::from_str(display_list).map_err(|e| JsError::new(&e.to_string()))?;
        let mut document = Document::new();
        let settings = PageSettings::from_wh(list.width, list.height)
            .ok_or_else(|| JsError::new("bad page size"))?;
        let mut page = document.start_page_with(settings);
        let mut surface = page.surface();
        for item in &list.items {
            self.draw(&mut surface, item)?;
        }
        surface.finish();
        page.finish();
        document
            .finish()
            .map_err(|e| JsError::new(&format!("{e:?}")))
    }
}

impl Exporter {
    fn draw(&self, surface: &mut Surface, item: &Item) -> Result<(), JsError> {
        match item {
            Item::Glyphs {
                font,
                size,
                y,
                color,
                text,
                glyphs,
            } => {
                let Some(first) = glyphs.first() else {
                    return Ok(());
                };
                let font = self
                    .fonts
                    .get(*font)
                    .ok_or_else(|| JsError::new("unknown font"))?;
                let mut cursor = first.x;
                let shaped: Vec<KrillaGlyph> = glyphs
                    .iter()
                    .map(|g| {
                        // krilla wants everything divided by the font size, y up.
                        let glyph = KrillaGlyph::new(
                            GlyphId::new(g.id),
                            g.advance / size,
                            (g.x - cursor) / size,
                            (y - g.y) / size,
                            0.0,
                            g.start..g.end,
                            None,
                        );
                        cursor += g.advance;
                        glyph
                    })
                    .collect();
                surface.set_fill(Some(solid(*color)));
                surface.draw_glyphs(
                    Point::from_xy(first.x, *y),
                    &shaped,
                    font.clone(),
                    text,
                    *size,
                    false,
                );
            }
            Item::Image { image, x, y, w, h } => {
                let image = self
                    .images
                    .get(*image)
                    .ok_or_else(|| JsError::new("unknown image"))?;
                let size = Size::from_wh(*w, *h).ok_or_else(|| JsError::new("bad image size"))?;
                surface.push_transform(&Transform::from_translate(*x, *y));
                surface.draw_image(image.clone(), size);
                surface.pop();
            }
            Item::Rect { x, y, w, h, color } => {
                surface.set_fill(Some(solid(*color)));
                draw_rect(surface, *x, *y, *w, *h)?;
            }
            Item::Gradient {
                x,
                y,
                w,
                h,
                from,
                to,
                stops,
            } => {
                let stops = stops
                    .iter()
                    .map(|s| Stop {
                        offset: unit(s.offset),
                        color: rgb::Color::new(s.color[0], s.color[1], s.color[2]).into(),
                        opacity: unit(s.opacity),
                    })
                    .collect();
                let paint: Paint = LinearGradient {
                    x1: from[0],
                    y1: from[1],
                    x2: to[0],
                    y2: to[1],
                    transform: Transform::identity(),
                    spread_method: SpreadMethod::Pad,
                    stops,
                    anti_alias: false,
                }
                .into();
                surface.set_fill(Some(Fill {
                    paint,
                    ..Default::default()
                }));
                draw_rect(surface, *x, *y, *w, *h)?;
            }
            Item::Multiply { items } => {
                surface.push_blend_mode(BlendMode::Multiply);
                surface.push_isolated();
                for item in items {
                    self.draw(surface, item)?;
                }
                surface.pop();
                surface.pop();
            }
        }
        Ok(())
    }
}

fn unit(value: f32) -> NormalizedF32 {
    NormalizedF32::new(value.clamp(0.0, 1.0)).unwrap_or(NormalizedF32::ONE)
}

fn solid(color: [u8; 3]) -> Fill {
    Fill {
        paint: rgb::Color::new(color[0], color[1], color[2]).into(),
        ..Default::default()
    }
}

fn draw_rect(surface: &mut Surface, x: f32, y: f32, w: f32, h: f32) -> Result<(), JsError> {
    let rect = Rect::from_xywh(x, y, w, h).ok_or_else(|| JsError::new("bad rect"))?;
    let mut path = PathBuilder::new();
    path.push_rect(rect);
    let path = path.finish().ok_or_else(|| JsError::new("bad rect"))?;
    surface.draw_path(&path);
    Ok(())
}
