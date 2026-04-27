import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getAllStandards, getStandardsByCategory, getProjectStandards, saveProjectStandards } from "./db";

export const standardsRouter = router({
  // Get all standards
  getAll: publicProcedure.query(async () => {
    const standards = await getAllStandards();
    return standards.map(std => ({
      ...std,
      requirements: std.requirements ? JSON.parse(std.requirements) : [],
      testMethods: std.testMethods ? JSON.parse(std.testMethods) : [],
      limits: std.limits ? JSON.parse(std.limits) : [],
      checklistItems: std.checklistItems ? JSON.parse(std.checklistItems) : [],
    }));
  }),

  // Get standards by category (UAE or International)
  getByCategory: publicProcedure
    .input(z.enum(["uae", "international"]))
    .query(async ({ input }) => {
      const standards = await getStandardsByCategory(input);
      return standards.map(std => ({
        ...std,
        requirements: std.requirements ? JSON.parse(std.requirements) : [],
        testMethods: std.testMethods ? JSON.parse(std.testMethods) : [],
        limits: std.limits ? JSON.parse(std.limits) : [],
        checklistItems: std.checklistItems ? JSON.parse(std.checklistItems) : [],
      }));
    }),

  // Get project-specific standards
  getProjectStandards: publicProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ input }) => {
      const standards = await getProjectStandards(input.projectId);
      return standards.map(std => ({
        ...std,
        requirements: std.requirements ? JSON.parse(std.requirements) : [],
        testMethods: std.testMethods ? JSON.parse(std.testMethods) : [],
        limits: std.limits ? JSON.parse(std.limits) : [],
        checklistItems: std.checklistItems ? JSON.parse(std.checklistItems) : [],
      }));
    }),

  // Save selected standards for a project
  saveProjectStandards: publicProcedure
    .input(z.object({
      projectId: z.string(),
      standardIds: z.array(z.number()),
    }))
    .mutation(async ({ input }) => {
      await saveProjectStandards(input.projectId, input.standardIds);
      return { success: true };
    }),
});
