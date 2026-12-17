import type { Locale } from "@/config/site";
import { BiologicalAgeCalculator } from "./BiologicalAgeCalculator";
import { BloodPressureChecker } from "./BloodPressureChecker";
import { BloodSugarConverter } from "./BloodSugarConverter";
import { BloodUnitConverter } from "./BloodUnitConverter";
import { BodyCompositionCalculator } from "./BodyCompositionCalculator";
import { DueDateCalculator } from "./DueDateCalculator";
import { BurnoutSelfCheck } from "./BurnoutSelfCheck";
import { CaffeineCalculator } from "./CaffeineCalculator";
import { CalorieMacroCalculator } from "./CalorieMacroCalculator";
import { CvdRiskCalculator } from "./CvdRiskCalculator";
import { FiberCalculator } from "./FiberCalculator";
import { FindriscCalculator } from "./FindriscCalculator";
import { Gad7Calculator } from "./Gad7Calculator";
import { HeartRateZonesCalculator } from "./HeartRateZonesCalculator";
import { HomaCalculator } from "./HomaCalculator";
import { IdealWeightCalculator } from "./IdealWeightCalculator";
import { IuConverter } from "./IuConverter";
import { OneRepMaxCalculator } from "./OneRepMaxCalculator";
import { Phq9Calculator } from "./Phq9Calculator";
import { OvulationCalculator } from "./OvulationCalculator";
import { PeriodCalculator } from "./PeriodCalculator";
import { PregnancyWeightCalculator } from "./PregnancyWeightCalculator";
import { ProteinCalculator } from "./ProteinCalculator";
import { RunningPaceCalculator } from "./RunningPaceCalculator";
import { SleepCycleCalculator } from "./SleepCycleCalculator";
import { SymptomChecker } from "./SymptomChecker";
import { VitaminDCalculator } from "./VitaminDCalculator";
import { VitaminDUnitConverter } from "./VitaminDUnitConverter";
import { WaterIntakeCalculator } from "./WaterIntakeCalculator";
import { Zone2Calculator } from "./Zone2Calculator";

/**
 * Слаг инструмента → компонент.
 *
 * Те же компоненты подключены как MDX-блоки в src/components/mdx/Mdx.tsx,
 * поэтому калькулятор можно врезать и в обычную статью.
 */
const WIDGETS: Record<string, (props: { locale: Locale }) => React.ReactElement> = {
  "caffeine-calculator": CaffeineCalculator,
  "calorie-macro-calculator": CalorieMacroCalculator,
  "biological-age-calculator": BiologicalAgeCalculator,
  "burnout-test": BurnoutSelfCheck,
  "bmi-calculator": BodyCompositionCalculator,
  "heart-rate-zones-calculator": HeartRateZonesCalculator,
  "water-intake-calculator": WaterIntakeCalculator,
  "sleep-calculator": SleepCycleCalculator,
  "vitamin-d-calculator": VitaminDCalculator,
  "vitamin-d-unit-converter": VitaminDUnitConverter,
  "iu-converter": IuConverter,
  "homa-ir-calculator": HomaCalculator,
  "ovulation-calculator": OvulationCalculator,
  "protein-calculator": ProteinCalculator,
  "fiber-calculator": FiberCalculator,
  "cvd-risk-calculator": CvdRiskCalculator,
  "findrisc-calculator": FindriscCalculator,
  "phq-9-depression-test": Phq9Calculator,
  "gad-7-anxiety-test": Gad7Calculator,
  "cold-flu-covid-checker": SymptomChecker,
  "blood-test-unit-converter": BloodUnitConverter,
  "blood-sugar-converter": BloodSugarConverter,
  "blood-pressure-checker": BloodPressureChecker,
  "due-date-calculator": DueDateCalculator,
  "ideal-weight-calculator": IdealWeightCalculator,
  "one-rep-max-calculator": OneRepMaxCalculator,
  "running-pace-calculator": RunningPaceCalculator,
  "period-calculator": PeriodCalculator,
  "pregnancy-weight-gain-calculator": PregnancyWeightCalculator,
  "zone-2-heart-rate-calculator": Zone2Calculator,
};

export function ToolWidget({ slug, locale }: { slug: string; locale: Locale }) {
  const Widget = WIDGETS[slug];
  return Widget ? <Widget locale={locale} /> : null;
}
