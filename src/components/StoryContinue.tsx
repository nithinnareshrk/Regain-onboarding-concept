interface StoryContinueProps {
  ready: boolean;
  onNext: () => void;
}

export function StoryContinue({ ready, onNext }: StoryContinueProps) {
  return (
    <div className="screen-footer">
      <button
        type="button"
        className="btn-primary story-continue"
        disabled={!ready}
        aria-hidden={!ready}
        onClick={onNext}
      >
        Continue
      </button>
    </div>
  );
}
