# ScanLab - MRI Simulation Tools

A collection of MRI data processing scripts and simulators for educational purposes.

## Projects

### 📊 Data Processing Scripts (`/scripts`)
- `brainweb_to_png.mjs` - Downloads BrainWeb MRI data and converts to PNG slices
- See `scripts/README_BRAINWEB.md` for usage instructions

### 🧠 TeslaMR Simulator (`/teslamr-sim`)
Interactive web-based MRI simulator for learning parameter optimization.

**Live Demo:** [teslamr-sim on GitHub](https://github.com/harshpatel/teslamr-sim)

Features:
- Real-time parameter adjustment (TR, TE, Flip Angle)
- Dynamic image filtering
- Scoring system with target parameters
- Multiple MRI cases (T1, T2, PD)

## Getting Started

### Data Processing
```bash
# Install dependencies
npm install

# Download and process BrainWeb data
node scripts/brainweb_to_png.mjs
```

### Run the Simulator
```bash
cd teslamr-sim
npm install
npm run dev
```

Visit http://localhost:3000

## Structure

```
scanlab/
├── scripts/           # Data processing utilities
│   └── brainweb_to_png.mjs
├── public/
│   └── phantoms/      # Generated MRI images
└── teslamr-sim/       # Next.js web application
    ├── app/
    ├── components/
    └── public/
```

## License

MIT

