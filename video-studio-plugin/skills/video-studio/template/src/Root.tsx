import React from "react";
import { Composition } from "remotion";
import { IncotermsV2, TOTAL } from "./IncotermsV2";

// Each new reel: copy IncotermsV2.tsx to a new file, change scenes/texts, register it here.
export const Root: React.FC = () => (
  <Composition id="Reel" component={IncotermsV2} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
