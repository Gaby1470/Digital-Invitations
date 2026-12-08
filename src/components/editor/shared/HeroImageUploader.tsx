"use client";

import CoverImageField from './CoverImageField';

type HeroImageUploaderProps = {
  value: string | undefined;
  onChange: (value: string) => void;
  label: string;
  focalPoint?: string;
  onFocalPointChange?: (value: string) => void;
};

// Phones show covers tall and narrow, so the preview uses a portrait ratio to make cropping visible.
export default function HeroImageUploader(props: HeroImageUploaderProps) {
  return <CoverImageField {...props} aspect="4/5" previewClassName="w-full max-w-64" />;
}
