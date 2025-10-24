# BrainWeb MRI Download Instructions

The `brainweb_to_png.mjs` script processes BrainWeb MRI volumes, but the files must be downloaded manually due to the interactive nature of the BrainWeb website.

## Steps to Download BrainWeb Data:

1. **Visit BrainWeb:**
   - Go to: https://brainweb.bic.mni.mcgill.ca/brainweb/

2. **Download T1-weighted volume:**
   - Select: **Modality: T1**
   - Select: **Slice thickness: 1mm**
   - Select: **Noise: 0%** (or 3% for more realistic)
   - Select: **RF: 0%** (or 20% for more realistic)
   - Click **[Download]**
   - Save as: `public/phantoms/t1.mnc.gz`

3. **Download T2-weighted volume:**
   - Select: **Modality: T2**
   - Keep same settings: 1mm, 0% noise, 0% RF
   - Click **[Download]**
   - Save as: `public/phantoms/t2.mnc.gz`

4. **Download PD-weighted volume:**
   - Select: **Modality: PD**
   - Keep same settings: 1mm, 0% noise, 0% RF
   - Click **[Download]**
   - Save as: `public/phantoms/pd.mnc.gz`

## Run the Conversion Script:

Once you have all three files downloaded, run:

```bash
node scripts/brainweb_to_png.mjs
```

This will:
- Extract center slices (axial, coronal, sagittal) from each volume
- Normalize the intensity values
- Save 9 PNG images total (3 slices × 3 modalities) in `public/phantoms/`

## Output Files:

- `brain_t1_axial.png`
- `brain_t1_coronal.png`
- `brain_t1_sagittal.png`
- `brain_t2_axial.png`
- `brain_t2_coronal.png`
- `brain_t2_sagittal.png`
- `brain_pd_axial.png`
- `brain_pd_coronal.png`
- `brain_pd_sagittal.png`

## Alternative: Using Sample Data

If you can't access BrainWeb, you can also use sample MRI data from other sources like OpenNeuro or place any MINC format `.mnc.gz` files in the `public/phantoms/` directory.

