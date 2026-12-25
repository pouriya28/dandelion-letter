import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import Dandelion from "./scene/Dandelion";
import Flower from "./scene/Flower";
import TableScene from "./scene/TableScene";
import Director from "./scene/Director";
import { LETTER } from "./letterText";
import Bouquet from "./scene/Bouquet";

export default function App() {
  const [blown, setBlown] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [letter, setLetter] = useState(false);
  const [bouquet, setBouquet] = useState(false);

  const hint = bouquet ? "" : letter ? "برای دیدن دسته‌گل، روی نامه بزن" : !blown ? "برای فوت‌کردن، لمس کن" : arrived && !letter ? "روی پاکت بزن" : "";

  return (
    <div className="stage" onPointerDown={() => setBlown(true)}>
      <Canvas frameloop={bouquet ? "never" : "always"} shadows camera={{ fov: 35, far: 200 }} dpr={[1, 1.75]}>
        <color attach="background" args={["#030304"]} />
        <Director blown={blown} onArrive={() => setArrived(true)} />
        <Flower />
        <Dandelion blown={blown} />
        <TableScene ready={arrived} onOpened={() => setLetter(true)} />
        <EffectComposer>
          <Bloom intensity={0.8} luminanceThreshold={0.55} mipmapBlur />
          <Vignette darkness={0.75} offset={0.25} />
        </EffectComposer>
      </Canvas>
      <div className="hint">{hint}</div>
      {letter && (
        <div className="letter-wrap" onClick={() => { setLetter(false); setBouquet(true); }}>
          <div className="letter">
            {LETTER.split("\n").map((line, i) => (
              <div key={i} className="line" style={{ animationDelay: `${1.2 + i * 1.6}s` }}>
                {line || "\u00a0"}
              </div>
            ))}
          </div>
        </div>
      )}
      {bouquet && <Bouquet />}
    </div>
  );
}

