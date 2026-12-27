# Outfit prompts for each ceremony

The site already has an outfit for every ceremony. They were sculpted in 3D for this website and carry the original
faces. No AI image tool was available here, so if you would like painted versions from the tool that made your
characters, use these prompts and drop the results in.

## Reference images

Upload `public/assets/bride-chibi.png` or `public/assets/groom-chibi.png`.

**Start every prompt with this:**

> Edit this exact character. Keep the face, eyes, smile, skin tone, hairstyle, head size, body proportions, camera angle and soft 3D clay-like style identical. Only change the outfit, accessories and arm pose. Full body, feet visible, facing the viewer, plain flat light-grey background, soft studio light from the upper left, no text, no watermark.

**Both keep their own hair showing in every outfit: no turban for him, no veil and no maang tikka for her.**

**Negative prompt:** turban, safa, veil, maang tikka, forehead jewellery, dupatta on the head, change of face, realistic skin, extra fingers, extra limbs, cropped feet, text, watermark, other people

| Ceremony | Groom | Bride |
| --- | --- | --- |
| **Lagan** | Ivory silk kurta, maroon embroidered sleeveless jacket, bare head, one hand raised in welcome | Coral anarkali suit with gold gota work, matching dupatta over one shoulder, holding a brass ceremonial thali with a small diya and marigolds |
| **Bhaat** | Peacock-blue kurta with gold embroidery and buttons, bare head, waving | Multicoloured Rajasthani lehenga in pink, saffron and teal panels, leheriya dupatta over one shoulder, palms together in welcome |
| **Haldi** | Plain mustard kurta, cream churidar, marigold garland, sitting cross-legged | Yellow lehenga, fresh white and yellow flower tiara and jewellery, sitting with her skirt spread, a brass bowl of haldi in her hands |
| **Mehendi** | Cream kurta, emerald embroidered jacket, sitting cross-legged | Green lehenga with a pink border, floral jewellery, sitting, both palms raised to show detailed mehendi |
| **Phere** | Ivory and gold achkan, churidar, maroon stole, bare head, marigold garland, mojari | Deep red bridal lehenga with dense gold zardozi, dupatta over one shoulder, nath, layered gold necklaces, red and gold bangles, marigold garland |
| **Baraat** | Wine-red sherwani with a gold yoke, pearls and a cream stole, cream churidar, no turban | Tangerine lehenga running into pink, magenta choli, yellow dupatta over one shoulder, flower in open hair |
| **Reception** | Midnight-blue sherwani embroidered in gold, cream churidar | Champagne lehenga with rose-gold embroidery, soft net dupatta over one shoulder, polished light jewellery |

Do both characters of a pair in the same session so that their light and finish match.

## Using a painted picture

The two of them are living 3D figures on the site, so a picture from another tool can only be shown as a still: that outfit will no longer walk, dance or blink.

1. Remove the background and save it as `public/assets/characters/<outfit>/bride.webp` or `groom.webp` (`couture`, `lagan`, `bhaat`, `haldi`, `mehendi`, `phera`, `baraat` or `reception`).
2. In `src/config/characterRigs.json`, set that outfit's `w` and `h` to the size of the picture (the groom's full height is 995).
3. In `src/lib/puppet.ts`, add the outfit's name to `STILLS`. The site then shows the pictures for both of them in that outfit.
