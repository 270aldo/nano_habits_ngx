import React, { useState } from 'react';
import { Share2, Twitter, MessageCircle, Link2, Check } from 'lucide-react';

interface ShareButtonsProps {
  shareUrl?: string;
  bioAgeDecay: number;
  bioAgeOptimized: number;
  onShare?: (platform: string) => void;
}

const ShareButtons: React.FC<ShareButtonsProps> = ({
  shareUrl,
  bioAgeDecay,
  bioAgeOptimized,
  onShare
}) => {
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const ageDiff = bioAgeDecay - bioAgeOptimized;
  const shareDisabled = !shareUrl;
  const fullUrl = shareUrl ? `${window.location.origin}${shareUrl}` : '';

  // Share messages
  const shareText = `Descubr\u00ed que podr\u00eda ganar ${ageDiff} a\u00f1os de edad biol\u00f3gica con NANO_HABITS. \u00bfCu\u00e1l es tu proyecci\u00f3n?`;
  const hashtags = 'NANOHABBITS,Biohacking,EdadBiologica';

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(fullUrl)}&hashtags=${hashtags}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${fullUrl}`)}`,
  };

  const handleCopyLink = async () => {
    if (shareDisabled) return;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      if (navigator.vibrate) navigator.vibrate(20);
      onShare?.('copy');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = (platform: keyof typeof shareLinks) => {
    if (shareDisabled) return;
    window.open(shareLinks[platform], '_blank', 'width=600,height=400');
    onShare?.(platform);
    if (navigator.vibrate) navigator.vibrate(20);
  };

  const handleNativeShare = async () => {
    if (shareDisabled) {
      setIsOpen(false);
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Mi Edad Biol\u00f3gica - NANO_HABITS',
          text: shareText,
          url: fullUrl
        });
        onShare?.('native');
      } catch (err) {
        // User cancelled or error
        setIsOpen(true);
      }
    } else {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="relative">
      {/* Main Share Button */}
      <button
      onClick={handleNativeShare}
      disabled={shareDisabled}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 ${shareDisabled ? 'bg-slate-900/40 border-slate-800 text-slate-700 cursor-not-allowed' : 'bg-slate-800/50 hover:bg-slate-700/50 border-slate-700/50 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-400'}`}
    >
        <Share2 className="w-4 h-4" />
        <span className="text-sm font-medium">Compartir</span>
      </button>

      {/* Share Dropdown */}
      {isOpen && (
        <div className="absolute bottom-full mb-2 right-0 w-48 p-2 rounded-xl bg-slate-900/95 border border-slate-700/50 backdrop-blur-sm shadow-xl animate-in slide-in-from-bottom-2 fade-in duration-200 z-50">
          {/* Twitter */}
          <button
            onClick={() => handleShare('twitter')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800/50 text-slate-300 hover:text-white transition-colors"
          >
            <Twitter className="w-4 h-4 text-sky-400" />
            <span className="text-sm">Twitter / X</span>
          </button>

          {/* WhatsApp */}
          <button
            onClick={() => handleShare('whatsapp')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800/50 text-slate-300 hover:text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-green-400" />
            <span className="text-sm">WhatsApp</span>
          </button>

          {/* Divider */}
          <div className="my-1 border-t border-slate-700/50" />

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800/50 text-slate-300 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">Copiado!</span>
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4 text-slate-400" />
                <span className="text-sm">Copiar enlace</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Backdrop to close dropdown */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default ShareButtons;
