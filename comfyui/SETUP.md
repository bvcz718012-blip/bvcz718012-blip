# ComfyUI + Lightning AI GPU Setup

## Option 1: Lightning AI (Cloud GPU - Recommended)

### 1. Create Lightning AI Account
- Go to https://lightning.ai
- Sign up (free credits available)
- Create a new Studio

### 2. Install ComfyUI in Lightning Studio
```bash
# In Lightning Studio terminal:
git clone https://github.com/comfyanonymous/ComfyUI.git
cd ComfyUI
pip install -r requirements.txt

# Install custom nodes for IP-Adapter
cd custom_nodes
git clone https://github.com/ltdrdata/ComfyUI-Manager.git
cd ..

# Download SDXL base model
wget -O models/checkpoints/sd_xl_base_1.0.safetensors \
  https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors

# Download IP-Adapter for face consistency
wget -O models/ipadapter/ip-adapter-faceid-plusv2_sdxl.bin \
  https://huggingface.co/h94/IP-Adapter-FaceID/resolve/main/ip-adapter-faceid-plusv2_sdxl.bin
```

### 3. Start ComfyUI with API enabled
```bash
python main.py --listen 0.0.0.0 --port 8188
```

### 4. Get your ComfyUI URL
- Lightning provides a public URL (e.g., `https://user-studio-12345.lightning.ai`)
- Add `--port 8188` to your ComfyUI URL
- Set in `.env.local`:
  ```
  COMFYUI_URL=https://your-lightning-comfyui-url:8188
  LIGHTNING_API_KEY=your_key
  ```

## Option 2: Local ComfyUI (If you have GPU)

### Windows
```powershell
git clone https://github.com/comfyanonymous/ComfyUI.git
cd ComfyUI
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py --listen 0.0.0.0 --port 8188
```

## Required Models

| Model | Type | Purpose |
|-------|------|---------|
| `sd_xl_base_1.0.safetensors` | SDXL Base | Cinematic / Cyberpunk / Noir |
| `animagine-xl-3.1.safetensors` | Anime SDXL | Anime style |
| `ip-adapter-faceid-plusv2_sdxl.bin` | IP-Adapter | Character consistency |
| `CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors` | CLIP Vision | IP-Adapter required |

## Import Workflows

1. Open ComfyUI in browser
2. Click "Load" button
3. Select workflow from `comfyui/workflows/`
4. Click "Queue Prompt" to test
5. Workflow templates:
   - `cinematic.json` - Standard cinematic scene
   - `anime.json` - Anime style scene
   - `cyberpunk.json` - Cyberpunk neon scene
   - `character.json` - Character reference (IP-Adapter)

## Workflow Node Structure

Each workflow has these required nodes:
- **CheckpointLoaderSimple** - Load base model
- **CLIPTextEncode (x2)** - Positive & negative prompts
- **EmptyLatentImage** - Set dimensions (16:9 = 1216x832)
- **KSampler** - Sampling parameters
- **VAEDecode** - Decode latents to image
- **SaveImage** - Output

For character consistency, additional nodes:
- **LoadImage** - Character reference photo
- **IPAdapterModelLoader** - Load IP-Adapter weights
- **CLIPVisionLoader** - Load CLIP Vision model
- **IPAdapterApply** - Apply IP-Adapter to model
