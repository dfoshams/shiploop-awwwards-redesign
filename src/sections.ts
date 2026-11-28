/**
 * Every chapter below the first screen, bundled as one separately-loaded
 * chunk. App renders the welcome screen and the 60-second explainer first,
 * then mounts these chapters in small idle-time batches (see App.tsx), so the
 * page becomes visible and interactive sooner without losing any content.
 */
export { TheProblem } from './components/TheProblem';
export { TheInsight } from './components/TheInsight';
export { LoopEngine } from './components/LoopEngine';
export { VesselSimulator } from './components/VesselSimulator';
export { FinancialWaterfall } from './components/FinancialWaterfall';
export { CharterSimulator } from './components/CharterSimulator';
export { VerificationLayer } from './components/VerificationLayer';
export { FeetBenchmark } from './components/FeetBenchmark';
export { RiskLab } from './components/RiskLab';
export { GlobalAndIndia } from './components/GlobalAndIndia';
export { EcosystemAndBusiness } from './components/EcosystemAndBusiness';
export { ScaleSimulator } from './components/ScaleSimulator';
export { AhaAndFinalCTA } from './components/AhaAndFinalCTA';
export { ClosingSequence } from './components/ClosingSequence';
export { RetrofitReport } from './components/calculator/RetrofitReport';
