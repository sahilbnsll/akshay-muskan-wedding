# A completely new outfit for the bride

`docs/dress-options.jpg` shows four versions that are ready to use now. To switch, change one word in
`src/config/wedding.ts`:

```ts
const brideDress: BrideDress = "maroon"; // "terracotta" | "maroon" | "rani" | "ivory"
```

Those keep the shape of the current dress. For a new shape, such as a lehenga with a dupatta, redraw her in the
tool that made the original character. Upload `public/assets/bride-chibi.png` and paste one of the prompts below.

**Start every prompt with this:**

> Edit this exact character. Keep her face, eyes, smile, skin tone, long straight black hair, head size, body proportions, standing pose, camera angle and soft 3D clay-like style identical. Only change her outfit and jewellery. Full body, feet visible, facing the viewer, plain flat light-grey background, soft studio light from the upper left, no text, no watermark.

**1. Classic red bridal lehenga**
> Deep red velvet lehenga choli with dense gold zardozi embroidery, elbow-length sleeves, a full flared floor-length skirt with a wide gold border. A sheer red dupatta with a gold edge pinned on the back of her head and falling over one shoulder, face and hair clearly visible. Gold and kundan choker, small maang tikka, jhumka earrings, red and gold bangles, gold juttis. She holds the same coral and blush rose bouquet.

**2. Blush and gold reception lehenga**
> Dusty blush lehenga with fine gold thread work and tiny pearls, a cap-sleeve blouse, a soft net dupatta draped over one shoulder only, a light diamond and pearl necklace, small drop earrings. She holds the same coral and blush rose bouquet.

**3. Rajasthani poshak**
> Rani pink and marigold orange Rajasthani poshak with gota patti work and a mirror-work border, a bandhani odhni draped over her head with her face and hair clearly visible, a borla on her forehead, traditional gold necklace, lac bangles. She holds a small marigold garland.

**4. Ivory and gold with a maroon dupatta**
> Ivory silk lehenga with antique gold embroidery, elbow-length sleeves, a contrasting deep maroon dupatta with a gold border over one shoulder, polki choker and earrings, gold bangles. She holds the same coral and blush rose bouquet.

To match the groom, upload `public/assets/groom-chibi.png` with the same first paragraph (changed to "his") and add:
> An ivory sherwani with subtle gold embroidery, a maroon stole over one shoulder and a maroon safa turban with a small gold brooch, showing some curly hair at the front.

## Adding the new image

Send me the picture and I can cut out the background and place it. The blinking and head movement depend on where the
eyes and neck are, so those positions (`RIGS` in `src/lib/puppet.ts`) need re-measuring for any new image.
