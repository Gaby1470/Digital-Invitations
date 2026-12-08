"use client";
import { DressCode } from "@/lib/custom_types";
import { toExternalUrl } from "@/lib/links";

type DressCodePreviewProps = {
  dressCode: DressCode;
  primaryColor?: string;
  textColor?: string;
};

const illustrations = {
  'Formal': {
    male: 'https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Attire/blacktie-man.png',
    female: 'https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Attire/blacktie-female.png'
  },
  'Semi-Formal': {
    male: 'https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Attire/formal-man.png',
    female: 'https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Attire/formal-female.png'
  },
  'Cocktail': {
    male: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/cocktail_male.svg',
    female: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/cocktail_female.svg'
  },
  'Garden Attire': {
    male: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/garden_male.svg',
    female: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/garden_female.svg'
  },
  'Casual': {
    male: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/casual_male.svg',
    female: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/casual_female.svg'
  },
  'Black Tie': {
    male: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/black_tie_male.svg',
    female: 'https://storage.googleapis.com/gemini-generative-ai/outfit-illustrations/black_tie_female.svg'
  }
};

export function DressCodePreview({ dressCode, primaryColor, textColor }: DressCodePreviewProps) {
  const manUrl = toExternalUrl(dressCode.pinterestUrlMan);
  const womanUrl = toExternalUrl(dressCode.pinterestUrlWoman);

  if (manUrl || womanUrl) {
    return (
      <div className="flex flex-wrap justify-center items-center gap-3 px-2">
        {manUrl && (
          <a
            href={manUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center mt-4 px-6 py-3 rounded-full transition-colors duration-300 font-sans text-xs tracking-widest uppercase active:scale-95"
            style={{ 
              border: `1px solid ${primaryColor || '#111'}`, 
              color: primaryColor || '#111',
              backgroundColor: 'transparent'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = primaryColor ? `${primaryColor}10` : '#f0f0f0'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Inspiración Hombres
          </a>
        )}
        {womanUrl && (
          <a
            href={womanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center mt-4 px-6 py-3 rounded-full transition-colors duration-300 font-sans text-xs tracking-widest uppercase active:scale-95"
            style={{ 
              border: `1px solid ${primaryColor || '#111'}`, 
              color: primaryColor || '#111',
              backgroundColor: 'transparent'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = primaryColor ? `${primaryColor}10` : '#f0f0f0'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Inspiración Mujeres
          </a>
        )}
      </div>
    );
  }

  if (dressCode.man && dressCode.woman) {
    const manIllustration = illustrations[dressCode.man as keyof typeof illustrations];
    const womanIllustration = illustrations[dressCode.woman as keyof typeof illustrations];

    if (manIllustration && womanIllustration) {
      return (
          <div className="text-center">
          <div className="flex justify-center items-start gap-6 md:gap-16">
              <div className="text-center flex-1">
              <img src={manIllustration.male} alt="Vestimenta para hombres" className="h-48 md:h-64 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2" style={{ color: primaryColor }}>Hombres</h3>
              <p className="text-md max-w-xs mx-auto" style={{ color: textColor, opacity: 0.8 }}>
                  {dressCode.man}
              </p>
              </div>
              <div className="text-center flex-1">
              <img src={womanIllustration.female} alt="Vestimenta para mujeres" className="h-48 md:h-64 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2" style={{ color: primaryColor }}>Mujeres</h3>
              <p className="text-md max-w-xs mx-auto" style={{ color: textColor, opacity: 0.8 }}>
                  {dressCode.woman}
              </p>
              </div>
          </div>
          </div>
      );
    }
  }

  return null;
}
