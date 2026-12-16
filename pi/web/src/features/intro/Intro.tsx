import { QRCodeSVG } from 'qrcode.react';
import { Screen } from '../../shared/screen/Screen';
import { KevinDialogue } from '../../shared/kevin-dialogue/KevinDialogue';
import { kevinLines } from '../../content/kevin.nl';
import { IdleTimer } from '../../shared/idle-timer/IdleTimer';
import { useQrStepTimeout } from '../../shared/useQrStepTimeout';
import { QR_TIMEOUT_MS } from '../../consts/consts';

const INTRO_NEXT_STEP = 'cables';
const introLines = [kevinLines.intro1, kevinLines.intro2, kevinLines.intro3, kevinLines.intro4, kevinLines.intro5];

export interface IntroProps {
  onComplete?: () => void;
}

export function Intro({ onComplete }: IntroProps) {
  const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
    INTRO_NEXT_STEP,
    QR_TIMEOUT_MS,
  );

  const handleStepChange = (step: number) => {
    if (step === introLines.length - 1) {
      startTimeoutAndSaveStep();
    }
  };

  return (
    <Screen className="intro">
      <KevinDialogue
        hasTeamBadge
        lines={introLines}
        lastLineContent={qrValue ? <QRCodeSVG value={qrValue} /> : null}
        onStepChange={handleStepChange}
        onComplete={onComplete}
      />
      {hasStarted && (
        <IdleTimer
          className="idle-timer--top"
          progress={progress}
          label="Tijd om de QR-code te scannen"
        />
      )}
    </Screen>
  );
}