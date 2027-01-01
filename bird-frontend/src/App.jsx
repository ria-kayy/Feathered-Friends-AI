import { useState, useRef } from "react";
import {
  Search,
  Columns2,
  Upload,
  Check,
  AlertTriangle,
  Plus,
  BookmarkCheck,
  Bookmark,
  RotateCcw,
} from "lucide-react";

// ============================================================================
// 🔧 ONLY LINE TO EDIT WHEN CONNECTING BACKEND:
// ============================================================================
const API_BASE_URL = import.meta.env.VITE_API_URL || "https://feathered-friends-ai.onrender.com";
const MAX_FILE_SIZE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

// ============================================================================
// MOCK FIELD-GUIDE DATA (4 CUB-200-2011 Species for Immediate Testing)
// ============================================================================
const SAMPLE_PLATES = [
  {
    id: "indigo-bunting",
    plateNo: "PL. 014",
    commonName: "Indigo Bunting",
    scientificName: "Passerina cyanea",
    family: "Cardinalidae",
    certaintyLabel: "Strong match",
    certaintyLevel: 88,
    summary:
      "Compact, thick-billed sparrow-sized songbird in uniform deep cobalt plumage. Lacks wingbars entirely; bill shows a stout, slightly curved upper mandible.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Passerina_cyanea_-adult_male-8.jpg/960px-Passerina_cyanea_-adult_male-8.jpg",
    fieldMarks: [
      { id: "m1", cue: "Bill profile", detail: "Short, conical, silver-blue lower mandible." },
      { id: "m2", cue: "Wing pattern", detail: "Plain dark wings — no pale wingbars present." },
      { id: "m3", cue: "Plumage tone", detail: "Richest cerulean on head, fading slightly on belly." },
      { id: "m4", cue: "Tail notch", detail: "Moderately short tail with shallow central notch." },
    ],
    lookalikes: [
      {
        id: "blue-grosbeak",
        commonName: "Blue Grosbeak",
        scientificName: "Passerina caerulea",
        distinction: "Noticeably larger with heavy, triangular bill and two bright rufous wingbars.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Blue_Grosbeak_%28Passerina_caerulea%29.jpg/960px-Blue_Grosbeak_%28Passerina_caerulea%29.jpg",
      },
      {
        id: "eastern-bluebird",
        commonName: "Eastern Bluebird",
        scientificName: "Sialia sialis",
        distinction: "Thin thrush-like bill, rusty-orange breast, and clean white belly.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Eastern_Bluebird-27527-2.jpg/960px-Eastern_Bluebird-27527-2.jpg",
      },
    ],
    defaultNotes: {
      habitat: "Brushy field edge, low saplings",
      lighting: "Clear morning light",
      behavior: "Perched high, singing short paired phrases.",
    },
  },
  {
    id: "belted-kingfisher",
    plateNo: "PL. 079",
    commonName: "Belted Kingfisher",
    scientificName: "Megaceryle alcyon",
    family: "Alcedinidae",
    certaintyLabel: "Very strong match",
    certaintyLevel: 94,
    summary:
      "Stocky, large-headed fisher with a ragged double crest and a dagger-like black bill. Slate-blue upperparts contrast sharply against a crisp white collar.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Belted_Kingfisher_female.jpg/960px-Belted_Kingfisher_female.jpg",
    fieldMarks: [
      { id: "k1", cue: "Crest silhouette", detail: "Shaggy, windswept slate-blue crest extending past crown." },
      { id: "k2", cue: "Bill profile", detail: "Long, straight, heavy black bill longer than head." },
      { id: "k3", cue: "Breast band", detail: "Broad blue-gray band (female adds rusty belly belt)." },
      { id: "k4", cue: "Collar mark", detail: "Complete white neck ring separating head and chest." },
    ],
    lookalikes: [
      {
        id: "green-kingfisher",
        commonName: "Green Kingfisher",
        scientificName: "Chloroceryle americana",
        distinction: "Much smaller, glossy dark green back without a shaggy crest.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Green_Kingfisher_%28Chloroceryle_americana%29.jpg/960px-Green_Kingfisher_%28Chloroceryle_americana%29.jpg",
      },
    ],
    defaultNotes: {
      habitat: "Overhanging branch above quiet pond margin",
      lighting: "Diffuse overcast",
      behavior: "Hovering briefly before a headfirst plunge.",
    },
  },
  {
    id: "scarlet-tanager",
    plateNo: "PL. 139",
    commonName: "Scarlet Tanager",
    scientificName: "Piranga olivacea",
    family: "Cardinalidae",
    certaintyLabel: "Moderate match",
    certaintyLevel: 76,
    summary:
      "High-contrast woodland songbird with vivid vermilion body plumage and velvety jet-black wings and tail. Pale yellowish-horn bill is slightly swollen along the edge.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Piranga_olivacea_-_male.jpg/960px-Piranga_olivacea_-_male.jpg",
    fieldMarks: [
      { id: "t1", cue: "Wing contrast", detail: "Solid black wings and tail with no white patches." },
      { id: "t2", cue: "Bill color", detail: "Stout, pale ivory-yellow bill." },
      { id: "t3", cue: "Body color", detail: "Uniform scarlet-red from crown to undertail coverts." },
      { id: "t4", cue: "Molt check", detail: "Watch for patchy olive-green feathers in late summer." },
    ],
    lookalikes: [
      {
        id: "summer-tanager",
        commonName: "Summer Tanager",
        scientificName: "Piranga rubra",
        distinction: "Entirely rosy-red including wings and tail; lacks black flight feathers.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Summer_Tanager_%28Piranga_rubra%29.jpg/960px-Summer_Tanager_%28Piranga_rubra%29.jpg",
      },
      {
        id: "northern-cardinal",
        commonName: "Northern Cardinal",
        scientificName: "Cardinalis cardinalis",
        distinction: "Pointed crest, black face mask, and bright red-orange conical bill.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Cardinal.jpg/960px-Cardinal.jpg",
      },
    ],
    defaultNotes: {
      habitat: "Upper canopy of mature deciduous oak woodland",
      lighting: "Dappled midday shade",
      behavior: "Moving deliberately along thick horizontal boughs.",
    },
  },
];

const LOADING_STEPS = [
  "Checking silhouette, bill profile, and posture...",
  "Reading wingbar contrast and primary projection...",
  "Comparing against close lookalikes in the index...",
];

export default function App() {
  const [activePlate, setActivePlate] = useState(SAMPLE_PLATES[0]);
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [locationStamp, setLocationStamp] = useState("Bengaluru · 12.9716° N, 77.5946° E");
  const [dateStamp] = useState(() =>
    new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()
  );

  // Interactive Modes
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50, visible: false });
  const [compareMode, setCompareMode] = useState(false);
  const [selectedLookalike, setSelectedLookalike] = useState(SAMPLE_PLATES[0].lookalikes[0]);
  const [lowClarityMode, setLowClarityMode] = useState(false);

  // Loading & Error
  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [error, setError] = useState("");

  // Field Marks Checklist & Margin Notes
  const [checkedMarks, setCheckedMarks] = useState({});
  const [notes, setNotes] = useState(SAMPLE_PLATES[0].defaultNotes);
  const [savedSighting, setSavedSighting] = useState(false);

  const fileInputRef = useRef(null);
  const imageContainerRef = useRef(null);

  const displayImage = uploadedPreview || activePlate.imageUrl;

  const selectSample = (plate) => {
    setUploadedPreview(null);
    setError("");
    setLowClarityMode(false);
    setCompareMode(false);
    setActivePlate(plate);
    setSelectedLookalike(plate.lookalikes[0]);
    setCheckedMarks({});
    setNotes(plate.defaultNotes);
    setSavedSighting(false);
  };

  const handleNewSighting = () => {
    setUploadedPreview(null);
    setError("");
    setLowClarityMode(false);
    setCompareMode(false);
    setLoupeEnabled(false);
    setCheckedMarks({});
    setNotes({ habitat: "", lighting: "", behavior: "" });
    setSavedSighting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFile = async (file) => {
    setError("");
    setSavedSighting(false);
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Unsupported format. Use a .jpg, .jpeg, or .png field photograph.");
      return;
    }

    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_FILE_SIZE_MB) {
      setError(`Image is ${sizeMb.toFixed(2)} MB. Please stay under ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setUploadedPreview(objectUrl);

    // Trigger calm field-observation loading copy
    setLoading(true);
    setLoadingStepIdx(0);
    const stepTimer = setInterval(() => {
      setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 900);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE_URL}/predict`, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Backend offline — showing local plate preview.");
      const data = await res.json();
      if (data.predictions && data.predictions.length > 0) {
        const top = data.predictions[0];
        const conf = top.confidence;
        setLowClarityMode(conf < 40);
        setActivePlate((prev) => ({
          ...prev,
          plateNo: "LIVE",
          commonName: top.species,
          scientificName: "CUB-200-2011 Index Match",
          certaintyLabel: conf >= 75 ? "Strong match" : conf >= 45 ? "Moderate match" : "Ambiguous — verify marks",
          certaintyLevel: Math.round(conf),
          summary: `Ranked first among 200 candidate species based on uploaded photograph. Cross-check bill profile, wing pattern, and overall silhouette below.`,
          lookalikes: data.predictions.slice(1).map((p, idx) => ({
            id: `api-${idx}`,
            commonName: p.species,
            scientificName: "Candidate lookalike",
            distinction: `Alternative match scored at ~${Math.round(p.confidence)}% relative certainty.`,
            imageUrl: objectUrl,
          })),
        }));
      }
    } catch {
      // Quiet fallback so UI stays testable even before FastAPI is started
      setLowClarityMode(false);
    } finally {
      clearInterval(stepTimer);
      setLoading(false);
    }
  };

  const handlePointerMove = (e) => {
    if (!loupeEnabled || !imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      setLoupePos({ x, y, visible: true });
    } else {
      setLoupePos((p) => ({ ...p, visible: false }));
    }
  };

  const toggleMark = (id) => {
    setCheckedMarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#F6F3EB] text-[#1B241E]">
      {/* 1. HEADER STRIP — Field Log Header */}
      <header className="border-b border-[#D6D0C2] bg-[#FBF9F5]">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif text-2xl font-medium tracking-tight">Field Plate</h1>
            <span className="hidden sm:inline text-xs font-mono text-[#525E56] border-l border-[#D6D0C2] pl-3">
              Avian Identification Log · CUB-200-2011
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 font-mono text-[11px] text-[#525E56]">
              <span>{dateStamp}</span>
              <span>/</span>
              <input
                type="text"
                value={locationStamp}
                onChange={(e) => setLocationStamp(e.target.value)}
                aria-label="Edit location stamp"
                className="bg-transparent border-b border-transparent hover:border-[#D6D0C2] focus:border-[#2F5D46] focus:outline-none w-56 text-[#1B241E]"
              />
            </div>

            <button
              onClick={handleNewSighting}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#1B241E] bg-[#1B241E] text-[#FBF9F5] hover:bg-[#2F5D46] hover:border-[#2F5D46] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Sighting
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-5 py-7">
        {/* Sample Specimen Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#D6D0C2]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#525E56] mr-1">
              Sample plates:
            </span>
            {SAMPLE_PLATES.map((plate) => {
              const isActive = !uploadedPreview && activePlate.id === plate.id;
              return (
                <button
                  key={plate.id}
                  onClick={() => selectSample(plate)}
                  className={`px-2.5 py-1 text-xs border transition cursor-pointer ${
                    isActive
                      ? "border-[#2F5D46] bg-[#2F5D46] text-[#FBF9F5]"
                      : "border-[#D6D0C2] bg-[#FBF9F5] text-[#1B241E] hover:border-[#1B241E]"
                  }`}
                >
                  <span className="font-mono text-[10px] mr-1.5 opacity-80">{plate.plateNo}</span>
                  {plate.commonName}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setLowClarityMode((v) => !v)}
            className={`px-2.5 py-1 text-[11px] font-mono border transition cursor-pointer ${
              lowClarityMode
                ? "border-[#9A5B13] bg-[#9A5B13] text-[#FBF9F5]"
                : "border-[#D6D0C2] text-[#525E56] hover:border-[#9A5B13] hover:text-[#9A5B13]"
            }`}
          >
            {lowClarityMode ? "Low-clarity state: ON" : "Preview low-clarity state"}
          </button>
        </div>

        {/* Two-Column Field Plate Layout */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* 2. MAIN STAGE (Left / Primary Column) */}
          <section className="lg:col-span-7 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FBF9F5] border border-[#D6D0C2] px-3.5 py-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLoupeEnabled((v) => !v)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs border transition cursor-pointer ${
                    loupeEnabled
                      ? "border-[#2F5D46] bg-[#2F5D46] text-[#FBF9F5]"
                      : "border-[#D6D0C2] text-[#1B241E] hover:border-[#1B241E]"
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  Field Loupe
                </button>

                <button
                  onClick={() => setCompareMode((v) => !v)}
                  disabled={!selectedLookalike}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs border transition cursor-pointer disabled:opacity-40 ${
                    compareMode
                      ? "border-[#9A5B13] bg-[#9A5B13] text-[#FBF9F5]"
                      : "border-[#D6D0C2] text-[#1B241E] hover:border-[#1B241E]"
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Compare Lookalikes
                </button>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#D6D0C2] hover:border-[#1B241E] text-[#1B241E] transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            {error && (
              <div className="border border-[#9A5B13] bg-[#FBF9F5] px-4 py-2.5 text-xs text-[#9A5B13] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Specimen Frame */}
            <div className="bg-[#FBF9F5] border border-[#D6D0C2] p-3">
              {compareMode && selectedLookalike ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#525E56] mb-1.5">
                      Specimen · {activePlate.commonName}
                    </div>
                    <img
                      src={displayImage}
                      alt={activePlate.commonName}
                      className="w-full h-72 object-cover border border-[#D6D0C2]"
                    />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#9A5B13] mb-1.5">
                      Compare · {selectedLookalike.commonName}
                    </div>
                    <img
                      src={selectedLookalike.imageUrl}
                      alt={selectedLookalike.commonName}
                      className="w-full h-72 object-cover border border-[#D6D0C2]"
                    />
                    <p className="text-xs text-[#525E56] mt-2 leading-relaxed">
                      {selectedLookalike.distinction}
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  ref={imageContainerRef}
                  onMouseMove={handlePointerMove}
                  onTouchMove={handlePointerMove}
                  onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
                  className={`relative overflow-hidden border border-[#D6D0C2] bg-[#ECE7DA] ${
                    loupeEnabled ? "cursor-crosshair" : "cursor-default"
                  }`}
                >
                  <img
                    src={displayImage}
                    alt={activePlate.commonName}
                    className={`w-full h-[420px] object-cover select-none transition ${
                      lowClarityMode ? "contrast-75 brightness-90 blur-[0.8px]" : ""
                    }`}
                    draggable={false}
                  />

                  {/* Interactive Field Loupe Lens */}
                  {loupeEnabled && loupePos.visible && (
                    <div
                      className="pointer-events-none absolute w-40 h-40 rounded-full border-2 border-[#1B241E] bg-no-repeat"
                      style={{
                        left: `calc(${loupePos.x}% - 80px)`,
                        top: `calc(${loupePos.y}% - 80px)`,
                        backgroundImage: `url(${displayImage})`,
                        backgroundSize: "260%",
                        backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                      }}
                    />
                  )}

                  {/* Loading Overlay — Field Observation Copy */}
                  {loading && (
                    <div className="absolute inset-0 bg-[#F6F3EB]/90 flex flex-col items-center justify-center px-6 text-center">
                      <p className="font-serif italic text-xl text-[#1B241E]">
                        {LOADING_STEPS[loadingStepIdx]}
                      </p>
                      <p className="font-mono text-[11px] text-[#525E56] mt-2">
                        ResNet18 · Inspecting field marks
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Plate Caption Bar */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-[#525E56]">
                <span>
                  {loupeEnabled
                    ? "Move pointer across photograph to inspect bill & wing detail."
                    : "FIG. 1 — Drag or upload a .jpg / .png plate (max 5 MB)."}
                </span>
                <span>{uploadedPreview ? "LOCAL UPLOAD" : activePlate.plateNo}</span>
              </div>
            </div>

            {/* 4. SIGHTING MARGIN / LOG NOTE */}
            <div className="bg-[#FBF9F5] border border-[#D6D0C2] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#D6D0C2] pb-2.5">
                <h3 className="font-serif text-lg font-medium">Sighting Margin</h3>
                <span className="font-mono text-[11px] text-[#525E56]">{dateStamp}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#525E56]">
                    Habitat
                  </span>
                  <input
                    type="text"
                    value={notes.habitat}
                    onChange={(e) => {
                      setNotes({ ...notes, habitat: e.target.value });
                      setSavedSighting(false);
                    }}
                    placeholder="e.g. Canopy edge, lake reedbed"
                    className="mt-1 w-full bg-[#F6F3EB] border border-[#D6D0C2] px-2.5 py-1.5 text-sm focus:border-[#2F5D46] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#525E56]">
                    Lighting
                  </span>
                  <input
                    type="text"
                    value={notes.lighting}
                    onChange={(e) => {
                      setNotes({ ...notes, lighting: e.target.value });
                      setSavedSighting(false);
                    }}
                    placeholder="e.g. Overcast, backlit"
                    className="mt-1 w-full bg-[#F6F3EB] border border-[#D6D0C2] px-2.5 py-1.5 text-sm focus:border-[#2F5D46] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#525E56]">
                  Behavior & field notes
                </span>
                <textarea
                  rows={2}
                  value={notes.behavior}
                  onChange={(e) => {
                    setNotes({ ...notes, behavior: e.target.value });
                    setSavedSighting(false);
                  }}
                  placeholder="Foraging height, posture, vocalization, flight pattern..."
                  className="mt-1 w-full bg-[#F6F3EB] border border-[#D6D0C2] px-2.5 py-1.5 text-sm focus:border-[#2F5D46] focus:outline-none resize-none"
                />
              </label>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => setSavedSighting(true)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                    savedSighting
                      ? "border-[#2F5D46] bg-[#2F5D46] text-[#FBF9F5]"
                      : "border-[#1B241E] bg-[#FBF9F5] text-[#1B241E] hover:bg-[#1B241E] hover:text-[#FBF9F5]"
                  }`}
                >
                  {savedSighting ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5" /> Sighting Recorded
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" /> Save Sighting
                    </>
                  )}
                </button>

                {savedSighting && (
                  <span className="font-mono text-[11px] text-[#2F5D46]">
                    Logged to session notebook.
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* 3. IDENTIFICATION SHEET (Right / Secondary Column) */}
          <aside className="lg:col-span-5 space-y-5">
            {/* Low-Clarity Notice */}
            {lowClarityMode && (
              <div className="border border-[#9A5B13] bg-[#FBF9F5] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#9A5B13]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <h4 className="font-mono text-[11px] uppercase tracking-wider font-medium">
                    Low-clarity / Ambiguous plate
                  </h4>
                </div>
                <p className="text-xs text-[#1B241E] leading-relaxed">
                  Distance, backlighting, or molt plumage is softening key wing and bill cues.
                  Try cropping closer to the head and folded wing, or check the lookalikes below
                  before recording a sighting.
                </p>
                <button
                  onClick={() => setLowClarityMode(false)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9A5B13] underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Dismiss notice
                </button>
              </div>
            )}

            {/* Primary Candidate Card */}
            <div className="bg-[#FBF9F5] border border-[#D6D0C2] p-6 space-y-5">
              <div className="border-b border-[#D6D0C2] pb-4">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#525E56] mb-2">
                  <span>{activePlate.family}</span>
                  <span className="px-2 py-0.5 border border-[#2F5D46] text-[#2F5D46]">
                    {lowClarityMode ? "Ambiguous match" : activePlate.certaintyLabel}
                  </span>
                </div>

                <h2 className="font-serif text-3xl font-medium tracking-tight leading-tight">
                  {activePlate.commonName}
                </h2>
                <p className="font-serif italic text-base text-[#525E56] mt-0.5">
                  {activePlate.scientificName}
                </p>

                {/* Subtle Certainty Bar */}
                <div className="mt-4">
                  <div className="h-1.5 w-full bg-[#E6E1D5]">
                    <div
                      className={`h-full transition-all duration-500 ${
                        lowClarityMode ? "bg-[#9A5B13]" : "bg-[#2F5D46]"
                      }`}
                      style={{
                        width: `${lowClarityMode ? 38 : activePlate.certaintyLevel}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1B241E]">{activePlate.summary}</p>

              {/* Field Marks Checklist */}
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525E56] mb-3">
                  Field marks to verify
                </h3>
                <ul className="space-y-2">
                  {activePlate.fieldMarks.map((mark) => {
                    const checked = !!checkedMarks[mark.id];
                    return (
                      <li key={mark.id}>
                        <button
                          onClick={() => toggleMark(mark.id)}
                          className={`w-full text-left flex items-start gap-2.5 p-2.5 border transition cursor-pointer ${
                            checked
                              ? "border-[#2F5D46] bg-[#F1F5F2]"
                              : "border-[#D6D0C2] bg-[#F6F3EB] hover:border-[#1B241E]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 shrink-0 border flex items-center justify-center ${
                              checked
                                ? "border-[#2F5D46] bg-[#2F5D46] text-[#FBF9F5]"
                                : "border-[#525E56]"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <div>
                            <div className="text-xs font-medium text-[#1B241E]">{mark.cue}</div>
                            <div className="text-xs text-[#525E56] mt-0.5">{mark.detail}</div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Close Lookalikes */}
            <div className="bg-[#FBF9F5] border border-[#D6D0C2] p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#D6D0C2] pb-2">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525E56]">
                  Close lookalikes
                </h3>
                <span className="font-mono text-[10px] text-[#525E56]">Click to compare</span>
              </div>

              <div className="space-y-2.5">
                {activePlate.lookalikes.map((bird) => {
                  const isSelected = selectedLookalike?.id === bird.id;
                  return (
                    <button
                      key={bird.id}
                      onClick={() => {
                        setSelectedLookalike(bird);
                        setCompareMode(true);
                      }}
                      className={`w-full text-left flex items-start gap-3 p-2.5 border transition cursor-pointer ${
                        isSelected && compareMode
                          ? "border-[#9A5B13] bg-[#FBF6EE]"
                          : "border-[#D6D0C2] bg-[#F6F3EB] hover:border-[#1B241E]"
                      }`}
                    >
                      <img
                        src={bird.imageUrl}
                        alt={bird.commonName}
                        className="w-16 h-14 object-cover border border-[#D6D0C2] shrink-0"
                      />
                      <div>
                        <div className="font-serif text-base font-medium leading-tight">
                          {bird.commonName}
                        </div>
                        <div className="font-serif italic text-xs text-[#525E56]">
                          {bird.scientificName}
                        </div>
                        <p className="text-xs text-[#525E56] mt-1 leading-snug">
                          {bird.distinction}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
