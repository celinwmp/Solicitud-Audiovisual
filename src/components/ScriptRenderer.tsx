import React from 'react';
import { Film, Mic, Video, Volume2, Clapperboard, FileText, CheckCircle2, Clock } from 'lucide-react';
import { GuionEscaletaInfo } from '../types';

interface ScriptRendererProps {
  guionInfo?: GuionEscaletaInfo;
  personasEnCamara?: string;
  isPrintVersion?: boolean;
}

interface ScriptBlock {
  type: 'scene' | 'twocolumn' | 'dialogue' | 'bullet' | 'text';
  sceneTitle?: string;
  videoText?: string;
  audioText?: string;
  speaker?: string;
  text?: string;
}

export function parseScriptContent(rawText: string): ScriptBlock[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split('\n');
  const blocks: ScriptBlock[] = [];
  let currentBlock: ScriptBlock | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (currentBlock) {
        blocks.push(currentBlock);
        currentBlock = null;
      }
      continue;
    }

    // Check for scene headers: e.g., "ESCENA 1:", "[ESCENA 1]", "BLOQUE 1:", "ESCENA:", "INT.", "EXT."
    const isSceneHeader =
      /^(\[?ESCENA\s*\d*[:\]\.-]?|\[?BLOQUE\s*\d*[:\]\.-]?|INT\.|EXT\.)/i.test(line);

    if (isSceneHeader) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = {
        type: 'scene',
        sceneTitle: line.replace(/^\[|\]$/g, ''),
      };
      blocks.push(currentBlock);
      currentBlock = null;
      continue;
    }

    // Check for bicolumn Video / Audio keywords: "VIDEO:" or "IMAGEN:" vs "AUDIO:" or "VOZ EN OFF:"
    const isVideoLine = /^(VIDEO|IMAGEN|VISUAL|CÁMARA|CAMARA)\s*[:\-]/i.test(line);
    const isAudioLine = /^(AUDIO|VOZ EN OFF|VOZ OFF|LOCUTOR|LOCUCIÓN|LOCUCION|DIÁLOGO|DIALOGO|MÚSICA|MUSICA|EFX|SFX)\s*[:\-]/i.test(line);

    if (isVideoLine) {
      if (currentBlock && currentBlock.type === 'twocolumn' && !currentBlock.audioText) {
        // already in a twocolumn block waiting for audio
      } else {
        if (currentBlock) blocks.push(currentBlock);
        currentBlock = {
          type: 'twocolumn',
          videoText: line.replace(/^(VIDEO|IMAGEN|VISUAL|CÁMARA|CAMARA)\s*[:\-]\s*/i, ''),
        };
      }
      continue;
    }

    if (isAudioLine) {
      const audioContent = line.replace(/^(AUDIO|VOZ EN OFF|VOZ OFF|LOCUTOR|LOCUCIÓN|LOCUCION|DIÁLOGO|DIALOGO|MÚSICA|MUSICA|EFX|SFX)\s*[:\-]\s*/i, '');
      const prefixMatch = line.match(/^(AUDIO|VOZ EN OFF|VOZ OFF|LOCUTOR|LOCUCIÓN|LOCUCION|DIÁLOGO|DIALOGO|MÚSICA|MUSICA|EFX|SFX)/i);
      const prefix = prefixMatch ? prefixMatch[0].toUpperCase() : 'AUDIO';

      if (currentBlock && currentBlock.type === 'twocolumn') {
        currentBlock.audioText = currentBlock.audioText
          ? `${currentBlock.audioText}\n[${prefix}]: ${audioContent}`
          : `[${prefix}]: ${audioContent}`;
        blocks.push(currentBlock);
        currentBlock = null;
      } else {
        if (currentBlock) blocks.push(currentBlock);
        blocks.push({
          type: 'twocolumn',
          videoText: 'Acción / Toma en cámara continua',
          audioText: `[${prefix}]: ${audioContent}`,
        });
      }
      continue;
    }

    // Check for bullets: "•", "-", "*"
    if (/^[•\-\*]\s+/.test(line) || /^\d+[\.\)]\s+/.test(line)) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = {
        type: 'bullet',
        text: line,
      };
      blocks.push(currentBlock);
      currentBlock = null;
      continue;
    }

    // If we are inside an unclosed twocolumn block, append text
    if (currentBlock && currentBlock.type === 'twocolumn') {
      if (currentBlock.audioText) {
        currentBlock.audioText += ` ${line}`;
      } else if (currentBlock.videoText) {
        currentBlock.videoText += ` ${line}`;
      }
      continue;
    }

    // Standard script / dialogue text
    if (currentBlock && currentBlock.type === 'text') {
      currentBlock.text += `\n${line}`;
    } else {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = {
        type: 'text',
        text: line,
      };
    }
  }

  if (currentBlock) {
    blocks.push(currentBlock);
  }

  return blocks;
}

export const ScriptRenderer: React.FC<ScriptRendererProps> = ({
  guionInfo,
  personasEnCamara,
  isPrintVersion = false,
}) => {
  if (!guionInfo || !guionInfo.requiere || guionInfo.tipoGuion === 'Sin Guion') {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-500 text-xs italic">
        Este proyecto no requiere redacción de guión o fue catalogado como grabación libre de cobertura.
      </div>
    );
  }

  const rawScript = guionInfo.contenidoGuion || '';
  const parsedBlocks = parseScriptContent(rawScript);

  return (
    <div className={`space-y-2 text-xs ${isPrintVersion ? 'space-y-1.5' : ''}`}>
      {/* Guion Meta Badge Header */}
      <div className={`flex flex-wrap items-center justify-between gap-2 bg-[#0052cc]/10 border border-[#0052cc]/25 rounded-lg ${isPrintVersion ? 'p-1.5 px-2.5 text-[10px]' : 'p-2 px-3 text-[11px]'}`}>
        <div className="flex items-center space-x-2">
          <Clapperboard className="w-3.5 h-3.5 text-[#0052cc] shrink-0" />
          <span className="font-black text-[#0052cc] uppercase">
            {guionInfo.tipoGuion || 'Guion de Producción'}
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[9.5px]">
          {personasEnCamara && (
            <span className="text-slate-700 font-semibold truncate max-w-[280px]">
              👤 Talento/Voces: <strong className="text-slate-900">{personasEnCamara}</strong>
            </span>
          )}
          <span
            className={`font-bold px-2 py-0.5 rounded-full border ${
              guionInfo.estado === 'Aprobado' || guionInfo.estado === 'Aprobado por cliente'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : guionInfo.estado === 'En revisión por cliente'
                ? 'bg-blue-100 text-blue-800 border-blue-300'
                : 'bg-amber-100 text-amber-800 border-amber-300'
            }`}
          >
            ● {guionInfo.estado || 'En elaboración'}
          </span>
        </div>
      </div>

      {/* Script Body Rendering */}
      {!rawScript.trim() ? (
        <div className="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-center text-slate-500 italic text-[11px]">
          Guión en proceso de redacción por el equipo creativo audiovisual.
        </div>
      ) : (
        <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm">
          {/* Script Format Column Header if twocolumn is detected */}
          {parsedBlocks.some((b) => b.type === 'twocolumn') && (
            <div className="grid grid-cols-2 bg-slate-100 border-b border-slate-300 font-black text-[#0052cc] text-[9.5px] uppercase tracking-wider py-1 px-2.5">
              <div className="flex items-center space-x-1.5 border-r border-slate-300 pr-2">
                <Video className="w-3.5 h-3.5 text-[#0052cc]" />
                <span>VIDEO / IMAGEN / PLANO VISUAL</span>
              </div>
              <div className="flex items-center space-x-1.5 pl-2">
                <Mic className="w-3.5 h-3.5 text-[#d91424]" />
                <span>AUDIO / DIÁLOGOS / VOZ EN OFF / EFX</span>
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-200">
            {parsedBlocks.map((block, idx) => {
              if (block.type === 'scene') {
                return (
                  <div
                    key={idx}
                    className="bg-[#0052cc]/10 border-y border-[#0052cc]/30 px-2.5 py-1 text-[10px] font-black text-[#0052cc] tracking-wide flex items-center space-x-2"
                  >
                    <Film className="w-3 h-3 text-[#0052cc] shrink-0" />
                    <span className="uppercase font-mono">{block.sceneTitle}</span>
                  </div>
                );
              }

              if (block.type === 'twocolumn') {
                return (
                  <div key={idx} className="grid grid-cols-2 divide-x divide-slate-200 text-[10.5px] leading-relaxed">
                    {/* Video Column */}
                    <div className="p-2 bg-white text-slate-800 font-sans space-y-0.5">
                      <span className="text-[8.5px] font-bold uppercase tracking-wider text-slate-400 block sm:hidden">
                        VIDEO
                      </span>
                      <p className="whitespace-pre-line">{block.videoText || '—'}</p>
                    </div>

                    {/* Audio Column */}
                    <div className="p-2 bg-slate-50/70 text-slate-900 font-sans space-y-0.5">
                      <span className="text-[8.5px] font-bold uppercase tracking-wider text-[#d91424] block sm:hidden">
                        AUDIO
                      </span>
                      <p className="whitespace-pre-line font-medium text-slate-900">
                        {block.audioText || '—'}
                      </p>
                    </div>
                  </div>
                );
              }

              if (block.type === 'bullet') {
                return (
                  <div key={idx} className="p-2 px-2.5 bg-white text-slate-900 text-[10.5px] flex items-start space-x-2 leading-relaxed">
                    <span className="text-[#0052cc] font-black text-xs mt-0.5">•</span>
                    <span className="font-semibold text-slate-800">{block.text?.replace(/^[•\-\*]\s+/, '')}</span>
                  </div>
                );
              }

              // Standard Script Text Block (Screenplay styling)
              return (
                <div key={idx} className="p-2.5 bg-white text-slate-900 text-[10.5px] leading-relaxed">
                  <p className="font-mono text-slate-800 whitespace-pre-line">{block.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {guionInfo.observaciones && (
        <div className="p-1.5 px-2 bg-amber-50/80 border border-amber-200 rounded-lg text-[9.5px] text-amber-900 flex items-start space-x-1.5">
          <span className="font-bold text-amber-800 shrink-0">📌 Indicaciones Técnicas:</span>
          <span>{guionInfo.observaciones}</span>
        </div>
      )}
    </div>
  );
};
