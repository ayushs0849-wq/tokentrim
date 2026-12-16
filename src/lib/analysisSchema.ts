
import { z } from "zod";

export const analysisSchema = z.object({
  missingInformation: z.array(z.string()),
  assumptions: z.array(z.string()),
  suggestions: z.array(z.string()),
});
