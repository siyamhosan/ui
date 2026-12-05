"use client";

import { createContext, useContext } from "react";

/** Opens one image full screen; `from` gets focus back on close. */
export type ShowImage = (
  image: { src: string; name: string },
  from: HTMLElement | null,
) => void;

export const ImagePreviewContext = createContext<ShowImage | null>(null);

export const useImagePreview = () => useContext(ImagePreviewContext);
