import { constructionSpecs } from "../construction/specs";
import { educationSpecs } from "../education/specs";
import { geometrySpecs } from "../geometry/specs";
import { healthSpecs } from "../health/specs";
import { statisticsSpecs } from "../statistics/specs";
import { travelSpecs } from "../travel/specs";
import { describeSpecs } from "./check-specs";

describeSpecs("geometry", geometrySpecs);
describeSpecs("statistics", statisticsSpecs);
describeSpecs("health", healthSpecs);
describeSpecs("travel", travelSpecs);
describeSpecs("education", educationSpecs);
describeSpecs("construction", constructionSpecs);
