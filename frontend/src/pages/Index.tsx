import { useAppStore } from "@/store/appStore";
import { LandingPage } from "@/components/pages/LandingPage";
import { UploadPage } from "@/components/pages/UploadPage";
import { ConfigurePage } from "@/components/pages/ConfigurePage";
import { ProcessingPage } from "@/components/pages/ProcessingPage";
import { ResultsPage } from "@/components/pages/ResultsPage";
import { DownloadPage } from "@/components/pages/DownloadPage";

const Index = () => {
  const currentStep = useAppStore((state) => state.currentStep);

  switch (currentStep) {
    case "landing":
      return <LandingPage />;
    case "upload":
      return <UploadPage />;
    case "configure":
      return <ConfigurePage />;
    case "processing":
      return <ProcessingPage />;
    case "results":
      return <ResultsPage />;
    case "download":
      return <DownloadPage />;
    default:
      return <LandingPage />;
  }
};

export default Index;
