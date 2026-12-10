export type WorkshopDepartmentZoneId =
  | "mekanik"
  | "yazilim"
  | "elektronik"
  | "bando";

export type WorkshopSharedZoneId = "sosyal_alan" | "arac_alani";

export type WorkshopZoneId = WorkshopDepartmentZoneId | WorkshopSharedZoneId;

export interface WorkshopWorldDimensions {
  readonly width: number;
  readonly height: number;
}

export interface WorkshopWorldPoint {
  /** Horizontal coordinate in world pixels (0..world.width). */
  readonly x: number;
  /** Vertical coordinate in world pixels (0..world.height). */
  readonly y: number;
}

export interface WorkshopWorldRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type SeatFacing = "up" | "down" | "left" | "right";
export type ChairVariant = "burgundy" | "blue";
export type NameplatePlacement = "above" | "below";

export interface WorkstationLaptopSpec {
  readonly x: number;
  readonly y: number;
  readonly facing: SeatFacing;
}

/**
 * Reusable workstation seat specification linking a chair, seated avatar,
 * tabletop laptop/computer, and collision-free nameplate position.
 * Designed so Stage B dynamic expansion can stamp additional bays cleanly.
 */
export interface WorkshopSeatAnchor {
  readonly id: string;
  readonly zoneId: WorkshopDepartmentZoneId;
  /** Chair center coordinate in world pixels. */
  readonly chairX: number;
  readonly chairY: number;
  /** Seated avatar center coordinate in world pixels. */
  readonly x: number;
  readonly y: number;
  readonly facing: SeatFacing;
  readonly chairVariant: ChairVariant;
  /**
   * Controls avatar stacking relative to its table/furniture:
   * - "behind": rendered behind z-30 tabletops (table & laptop occlude lower body).
   * - "front": rendered on top of z-35 front chair seat and behind z-45 chair backrest.
   * - "side": seated at the left/right end of a table, facing inward.
   */
  readonly seatDepth: "behind" | "front" | "side";
  readonly laptop: WorkstationLaptopSpec;
  readonly nameplatePlacement: NameplatePlacement;
}

export interface WorkshopZoneLabelSpec {
  readonly id: WorkshopZoneId;
  readonly label: string;
  readonly isDepartment: boolean;
  readonly x: number;
  readonly y: number;
}
