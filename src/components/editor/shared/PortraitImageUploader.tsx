"use client";

import CoverImageField from './CoverImageField';

type PortraitImageUploaderProps = {
  value: string | undefined;
  onChange: (value: string) => void;
  label: string;
  focalPoint?: string;
  onFocalPointChange?: (value: string) => void;
};

export default function PortraitImageUploader(props: PortraitImageUploaderProps) {
  return <CoverImageField {...props} aspect="13/18" previewClassName="w-52" />;
}
