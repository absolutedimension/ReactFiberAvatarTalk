import "./status-message.css";
import { useTranslation } from "react-i18next";

type Properties = {
    isRecording: boolean;
};

export default function StatusMessage({ isRecording }: Properties) {
    const { t } = useTranslation();
    if (!isRecording) {
        return null;
    }

    return (
        <div className="flex items-center gap-2">
            <div className="relative h-4 w-4 overflow-hidden flex items-end justify-between gap-0.5">
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className="w-1 rounded-full bg-brand-primary"
                        style={{
                            animation: `barHeight${(i % 3) + 1} 1s ease-in-out infinite`,
                            animationDelay: `${i * 0.1}s`
                        }}
                    />
                ))}
            </div>
            <p className="text-xs text-brand-dark font-medium">{t("status.conversationInProgress")}</p>
        </div>
    );
}
