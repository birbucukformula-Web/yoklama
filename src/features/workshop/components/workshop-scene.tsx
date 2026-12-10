"use client";

import { useMemo } from "react";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  CurrentUserGroundRing,
  WorkshopBottomPillarsOverlay,
  WorkshopContactShadow,
  WorkshopSoftShellLayer,
  WorkshopSprite,
} from "@/src/features/workshop/components/workshop-architecture";
import {
  WorkshopMemberAvatar,
  WorkshopMemberNameplate,
} from "@/src/features/workshop/components/workshop-member";
import { WORKSHOP_SPRITES } from "@/src/features/workshop/data/workshop-sprite-manifest";
import {
  BASE_WORKSHOP_SEATS,
  BASE_WORKSHOP_WORLD,
  BASE_WORKSHOP_ZONE_LABELS,
  EXTRA_UNOCCUPIED_CHAIRS,
  placeStageAPrototypeMembers,
} from "@/src/features/workshop/data/workshop-stage-a-layout";
import type {
  ChairVariant,
  SeatFacing,
} from "@/src/features/workshop/types/scene-layout";
import type {
  ActiveWorkshopMember,
  WorkshopStatus,
} from "@/src/features/workshop/types/workshop";

interface WorkshopSceneProps {
  members: readonly ActiveWorkshopMember[];
  status: WorkshopStatus;
  currentUserId?: string;
  isCurrentUserHighlighted?: boolean;
}

/**
 * Ambient workstation laptops rendered on select unoccupied seats so the
 * workshop looks lived-in without overlapping mechanical/electronics props.
 */
const AMBIENT_LAPTOP_SEAT_IDS = new Set<string>([
  "mekanik-10",
  "yazilim-3",
  "elektronik-4",
]);

function getChairSprite(facing: SeatFacing, variant: ChairVariant): {
  src: string;
  w: number;
  h: number;
} {
  if (facing === "down") {
    return { src: WORKSHOP_SPRITES.chairBurgundyDown, w: 40, h: 69 };
  }
  if (facing === "left") {
    return {
      src:
        variant === "blue"
          ? WORKSHOP_SPRITES.chairBlueLeft
          : WORKSHOP_SPRITES.chairBurgundyLeft,
      w: 42,
      h: 60,
    };
  }
  if (facing === "right") {
    return { src: WORKSHOP_SPRITES.chairBurgundyRight, w: 42, h: 60 };
  }
  return {
    src:
      variant === "blue"
        ? WORKSHOP_SPRITES.chairBlueUp
        : WORKSHOP_SPRITES.chairBurgundyUp,
    w: 40,
    h: 58,
  };
}

function getFrontBackrestSprite(variant: ChairVariant): string {
  return variant === "blue"
    ? WORKSHOP_SPRITES.chairBlueUpBackrest
    : WORKSHOP_SPRITES.chairBurgundyUpBackrest;
}

/**
 * Reusable organic potted plant placements across the base workshop using
 * three distinct botanical variants (palm, ficus, tropical).
 */
const BASE_PLANTS: readonly {
  readonly id: string;
  readonly src: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly shadowY: number;
  readonly zClassName?: string;
}[] = Object.freeze([
  {
    id: "plant-1",
    src: WORKSHOP_SPRITES.plantFicus,
    x: 328,
    y: 128,
    w: 46,
    h: 68,
    shadowY: 192,
  },
  {
    id: "plant-2",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 388,
    y: 118,
    w: 54,
    h: 74,
    shadowY: 188,
  },
  {
    id: "plant-3",
    src: WORKSHOP_SPRITES.plantFicus,
    x: 392,
    y: 288,
    w: 44,
    h: 65,
    shadowY: 349,
  },
  {
    id: "plant-4",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 688,
    y: 124,
    w: 50,
    h: 69,
    shadowY: 189,
  },
  {
    id: "plant-5",
    src: WORKSHOP_SPRITES.plantFicus,
    x: 692,
    y: 292,
    w: 44,
    h: 65,
    shadowY: 353,
  },
  {
    id: "plant-6",
    src: WORKSHOP_SPRITES.plantTropical,
    x: 836,
    y: 234,
    w: 48,
    h: 82,
    shadowY: 312,
  },
  {
    id: "plant-7",
    src: WORKSHOP_SPRITES.plantFicus,
    x: 1284,
    y: 182,
    w: 46,
    h: 68,
    shadowY: 246,
  },
  {
    id: "plant-8",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 1362,
    y: 186,
    w: 46,
    h: 63,
    shadowY: 246,
  },
  {
    id: "plant-9",
    src: WORKSHOP_SPRITES.plantTropical,
    x: 1492,
    y: 170,
    w: 48,
    h: 82,
    shadowY: 248,
  },
  {
    id: "plant-10",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 472,
    y: 620,
    w: 52,
    h: 71,
    shadowY: 687,
  },
  {
    id: "plant-11",
    src: WORKSHOP_SPRITES.plantTropical,
    x: 108,
    y: 724,
    w: 50,
    h: 86,
    shadowY: 806,
  },
  {
    id: "plant-12",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 1478,
    y: 736,
    w: 52,
    h: 71,
    shadowY: 804,
  },
  // Interior floor-grounded plants flanking the two blue sofas (never floating on glass)
  {
    id: "plant-sofa-left",
    src: WORKSHOP_SPRITES.plantFicus,
    x: 722,
    y: 766,
    w: 44,
    h: 65,
    shadowY: 826,
    zClassName: "z-[16]",
  },
  {
    id: "plant-sofa-right",
    src: WORKSHOP_SPRITES.plantPalm,
    x: 1068,
    y: 762,
    w: 48,
    h: 66,
    shadowY: 824,
    zClassName: "z-[16]",
  },
]);

export function WorkshopScene({
  members,
  status,
  currentUserId,
  isCurrentUserHighlighted = false,
}: WorkshopSceneProps) {
  const isEmpty = members.length === 0;
  const density =
    members.length > 40
      ? "dense"
      : members.length > 16
        ? "compact"
        : "normal";

  const { placed, occupiedSeatIds } = useMemo(
    () => placeStageAPrototypeMembers(members),
    [members]
  );

  const { width: worldW, height: worldH } = BASE_WORKSHOP_WORLD;

  const backAndSideMembers = useMemo(
    () => placed.filter((item) => item.seat.seatDepth !== "front"),
    [placed]
  );
  const frontMembers = useMemo(
    () => placed.filter((item) => item.seat.seatDepth === "front"),
    [placed]
  );

  const currentUserPlaced = useMemo(
    () =>
      currentUserId
        ? placed.find((item) => item.member.id === currentUserId) ?? null
        : null,
    [currentUserId, placed]
  );

  const backAndSideChairs = useMemo(
    () => [
      ...BASE_WORKSHOP_SEATS.filter((seat) => seat.facing !== "up").map(
        (seat) => ({
          id: seat.id,
          x: seat.chairX,
          y: seat.chairY,
          facing: seat.facing,
          variant: seat.chairVariant,
        })
      ),
      ...EXTRA_UNOCCUPIED_CHAIRS.filter((chair) => chair.facing !== "up"),
    ],
    []
  );

  const frontFacingChairs = useMemo(
    () => [
      ...BASE_WORKSHOP_SEATS.filter((seat) => seat.facing === "up").map(
        (seat) => ({
          id: seat.id,
          x: seat.chairX,
          y: seat.chairY,
          variant: seat.chairVariant,
          isOccupied: occupiedSeatIds.has(seat.id),
        })
      ),
      ...EXTRA_UNOCCUPIED_CHAIRS.filter((chair) => chair.facing === "up").map(
        (chair) => ({
          id: chair.id,
          x: chair.x,
          y: chair.y,
          variant: chair.variant,
          isOccupied: false,
        })
      ),
    ],
    [occupiedSeatIds]
  );

  const activeWorkstationLaptops = useMemo(() => {
    const laptops: {
      id: string;
      x: number;
      y: number;
      facing: SeatFacing;
    }[] = [];
    const seen = new Set<string>();

    for (const item of placed) {
      if (seen.has(item.seat.id)) continue;
      seen.add(item.seat.id);
      laptops.push({
        id: item.seat.id,
        x: item.seat.laptop.x,
        y: item.seat.laptop.y,
        facing: item.seat.laptop.facing,
      });
    }

    for (const seat of BASE_WORKSHOP_SEATS) {
      if (
        !occupiedSeatIds.has(seat.id) &&
        AMBIENT_LAPTOP_SEAT_IDS.has(seat.id) &&
        !seen.has(seat.id)
      ) {
        seen.add(seat.id);
        laptops.push({
          id: seat.id,
          x: seat.laptop.x,
          y: seat.laptop.y,
          facing: seat.laptop.facing,
        });
      }
    }

    return laptops;
  }, [occupiedSeatIds, placed]);

  return (
    <Card className="overflow-hidden border border-border bg-card py-0 shadow-xs ring-0">
      <div
        data-workshop-stage="stage-a2-hybrid-v1"
        className="relative isolate aspect-[5/3] w-full overflow-hidden bg-[#F6E2CE]"
      >
        {/* Layer 1: Soft Expandable Ceramic Floor, Daylight, Walls & Columns */}
        <WorkshopSoftShellLayer width={worldW} height={worldH} />

        {/* Layer 2: Modular Architectural Doors & Varied Panoramic Windows */}
        {/* Top-left balcony glass door (clear interior floor access, no exterior balcony) */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.doorBalcony}
          x={76}
          y={16}
          w={98}
          h={126}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        {/* Top panoramic window bays with varied organic outdoor greenery */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayA}
          x={192}
          y={22}
          w={236}
          h={110}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayB}
          x={436}
          y={22}
          w={284}
          h={110}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        {/* Back-right glass staircase & top-right double glass entrance door */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowStaircase}
          x={1184}
          y={18}
          w={136}
          h={186}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.doorEntranceDouble}
          x={1384}
          y={22}
          w={144}
          h={224}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />

        {/* Bottom panoramic window bays (cleanly below interior floor parapet at y=852) */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayC}
          x={18}
          y={852}
          w={248}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayA}
          x={272}
          y={852}
          w={250}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayB}
          x={564}
          y={852}
          w={290}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayC}
          x={860}
          y={852}
          w={290}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayA}
          x={1192}
          y={852}
          w={194}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.windowBayB}
          x={1392}
          y={852}
          w={190}
          h={96}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[4]"
          stretch
        />
        <WorkshopBottomPillarsOverlay width={worldW} height={worldH} />

        {/* Layer 3A & 4: Storage Racks, Shared Zones, Fixed Decor & Plants */}
        {/* Left Mekanik Parts Rack */}
        <WorkshopContactShadow
          x={64}
          y={174}
          w={14}
          h={550}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[6]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.rackMekanikLeft}
          x={8}
          y={164}
          w={66}
          h={568}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
          stretch
        />

        {/* Back Yazılım Storage Shelving */}
        <WorkshopContactShadow
          x={1014}
          y={246}
          w={290}
          h={16}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[6]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.shelvesBackYazilim}
          x={1012}
          y={94}
          w={292}
          h={142}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />

        {/* Right Elektronik Organizer Cabinet */}
        <WorkshopContactShadow
          x={1450}
          y={324}
          w={16}
          h={286}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[6]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.cabinetElektronikRight}
          x={1456}
          y={314}
          w={78}
          h={309}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />

        {/* Wall Posters & Fire Alarm, Mekanik Boxes, Printer Station */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorWallPosters}
          x={878}
          y={94}
          w={112}
          h={100}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />
        <WorkshopContactShadow
          x={202}
          y={186}
          w={86}
          h={12}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[6]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorBoxesPair}
          x={202}
          y={144}
          w={86}
          h={46}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />
        <WorkshopContactShadow
          x={1470}
          y={732}
          w={52}
          h={12}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[6]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorPrinterStation}
          x={1472}
          y={642}
          w={52}
          h={101}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />

        {/* Central Column FST Banner, Butterfly Mirror, Spare Tires & Water Dispenser */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorFstBanner}
          x={732}
          y={128}
          w={82}
          h={122}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[12]"
        />
        <WorkshopContactShadow
          x={706}
          y={520}
          w={50}
          h={12}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tiresStack}
          x={706}
          y={448}
          w={50}
          h={79}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[12]"
        />
        <WorkshopContactShadow
          x={748}
          y={524}
          w={78}
          h={16}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorButterflyMirror}
          x={748}
          y={338}
          w={78}
          h={192}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />
        <WorkshopContactShadow
          x={836}
          y={460}
          w={44}
          h={12}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.decorWaterDispenser}
          x={836}
          y={372}
          w={44}
          h={95}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[12]"
        />

        {/* Sosyal Alan Lounge */}
        <WorkshopSprite
          src={WORKSHOP_SPRITES.rugSosyalAlan}
          x={434}
          y={334}
          w={274}
          h={166}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[5]"
          stretch
        />
        <WorkshopContactShadow
          x={474}
          y={376}
          w={194}
          h={18}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.sofaGray}
          x={474}
          y={292}
          w={194}
          h={98}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[12]"
        />
        <WorkshopContactShadow
          x={442}
          y={444}
          w={68}
          h={14}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.armchairYellow}
          x={442}
          y={376}
          w={72}
          h={77}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />
        <WorkshopContactShadow
          x={628}
          y={444}
          w={68}
          h={14}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.armchairBurgundy}
          x={628}
          y={374}
          w={72}
          h={82}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
          flipX
        />
        <WorkshopContactShadow
          x={538}
          y={456}
          w={72}
          h={14}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableCoffeeSosyal}
          x={536}
          y={394}
          w={76}
          h={73}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />

        {/* Araç Alanı (Black FST Formula Student Car, Tires, Cones & Tool Cart) */}
        <WorkshopContactShadow
          x={662}
          y={714}
          w={62}
          h={15}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tiresStack}
          x={662}
          y={626}
          w={62}
          h={97}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />
        <WorkshopContactShadow
          x={728}
          y={714}
          w={54}
          h={14}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.conesPair}
          x={728}
          y={658}
          w={54}
          h={61}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />
        <WorkshopContactShadow
          x={794}
          y={708}
          w={252}
          h={22}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.carFst}
          x={788}
          y={596}
          w={266}
          h={126}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[16]"
        />
        <WorkshopContactShadow
          x={1064}
          y={718}
          w={54}
          h={14}
          worldW={worldW}
          worldH={worldH}
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.toolCart}
          x={1064}
          y={650}
          w={54}
          h={72}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[14]"
        />

        {/* Interior Floor-Grounded Bottom Blue 2-Seater Sofas (cleanly on warm ceramic tiles) */}
        <WorkshopContactShadow
          x={578}
          y={824}
          w={122}
          h={15}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.sofaBlueWindow}
          x={576}
          y={758}
          w={126}
          h={78}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[16]"
        />
        <WorkshopContactShadow
          x={928}
          y={824}
          w={122}
          h={15}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[10]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.sofaBlueWindow}
          x={926}
          y={758}
          w={126}
          h={78}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[16]"
        />

        {/* Varied Organic Potted Plants */}
        {BASE_PLANTS.map((plant) => (
          <div key={plant.id}>
            <WorkshopContactShadow
              x={plant.x + 2}
              y={plant.shadowY}
              w={plant.w - 4}
              h={11}
              worldW={worldW}
              worldH={worldH}
              zClassName="z-[10]"
            />
            <WorkshopSprite
              src={plant.src}
              x={plant.x}
              y={plant.y}
              w={plant.w}
              h={plant.h}
              worldW={worldW}
              worldH={worldH}
              zClassName={plant.zClassName ?? "z-[14]"}
            />
          </div>
        ))}

        {/* Thinner, Subtler Current-User Red Elliptical Ground Ring */}
        {currentUserPlaced && (
          <CurrentUserGroundRing
            x={currentUserPlaced.seat.chairX}
            y={
              currentUserPlaced.seat.facing === "down"
                ? currentUserPlaced.seat.chairY + 4
                : currentUserPlaced.seat.chairY + 14
            }
            worldWidth={worldW}
            worldHeight={worldH}
            isHighlighted={isCurrentUserHighlighted}
          />
        )}

        {/* Layer 3B: Back-Facing & Side-Facing Chairs (behind avatars) */}
        {backAndSideChairs.map((chair) => {
          const sprite = getChairSprite(chair.facing, chair.variant);
          return (
            <WorkshopSprite
              key={chair.id}
              src={sprite.src}
              x={chair.x - sprite.w / 2}
              y={chair.y - sprite.h / 2}
              w={sprite.w}
              h={sprite.h}
              worldW={worldW}
              worldH={worldH}
              zClassName="z-[15]"
            />
          );
        })}

        {/* Layer 5A: Back-Seated & Side-Seated Live Customizable Avatars (z-20) */}
        {!isEmpty && (
          <div
            aria-label={`Atölyede görünen üyeler (${members.length})`}
            className="pointer-events-none absolute inset-0 z-20"
          >
            {backAndSideMembers.map((item) => (
              <WorkshopMemberAvatar
                key={item.member.id}
                member={item.member}
                facing={item.seat.facing}
                position={{
                  x: Number(((item.seat.x / worldW) * 100).toFixed(3)),
                  y: Number(((item.seat.y / worldH) * 100).toFixed(3)),
                }}
                isCurrentUser={
                  Boolean(currentUserId) && item.member.id === currentUserId
                }
              />
            ))}
          </div>
        )}

        {/* Layer 3C: Modular Department Tabletops (z-30 — occludes back-seated lower torsos) */}
        {/* Mekanik Tables */}
        <WorkshopContactShadow
          x={138}
          y={346}
          w={190}
          h={18}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableMekanikOval}
          x={134}
          y={242}
          w={198}
          h={135}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />

        <WorkshopContactShadow
          x={130}
          y={530}
          w={240}
          h={18}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableMekanikWorkbench}
          x={126}
          y={432}
          w={246}
          h={138}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />

        <WorkshopContactShadow
          x={128}
          y={708}
          w={338}
          h={18}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableMekanikBottom}
          x={124}
          y={618}
          w={346}
          h={107}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />

        {/* BANDO White Desks (strictly non-music) */}
        <WorkshopContactShadow
          x={450}
          y={224}
          w={256}
          h={14}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        {[448, 534, 620].map((deskX) => (
          <WorkshopSprite
            key={deskX}
            src={WORKSHOP_SPRITES.deskBandoWhite}
            x={deskX}
            y={184}
            w={86}
            h={48}
            worldW={worldW}
            worldH={worldH}
            zClassName="z-30"
          />
        ))}

        {/* Yazılım Oval Wooden Table (refined slightly compact 312x127 footprint) */}
        <WorkshopContactShadow
          x={978}
          y={412}
          w={304}
          h={22}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableYazilimOval}
          x={974}
          y={312}
          w={312}
          h={127}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />

        {/* Elektronik Red-Framed Table + Connected 3-Bay Wooden Bench */}
        <WorkshopContactShadow
          x={900}
          y={578}
          w={480}
          h={18}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-[25]"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableElektronikRed}
          x={896}
          y={492}
          w={130}
          h={82}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />
        <WorkshopSprite
          src={WORKSHOP_SPRITES.tableElektronikWood}
          x={1024}
          y={492}
          w={360}
          h={113}
          worldW={worldW}
          worldH={worldH}
          zClassName="z-30"
        />

        {/* Oriented Per-Seat Workstation Laptops (z-[32]) */}
        {activeWorkstationLaptops.map((laptop) => {
          const isUp = laptop.facing === "up";
          return (
            <WorkshopSprite
              key={laptop.id}
              src={
                isUp ? WORKSHOP_SPRITES.laptopUp : WORKSHOP_SPRITES.laptopDown
              }
              x={laptop.x}
              y={laptop.y}
              w={isUp ? 38 : 38}
              h={isUp ? 38 : 24}
              worldW={worldW}
              worldH={worldH}
              zClassName="z-[32]"
            />
          );
        })}

        {/* Layer 3D: Front-Facing Chair Bases (z-[35]) */}
        {frontFacingChairs.map((chair) => {
          const sprite = getChairSprite("up", chair.variant);
          return (
            <WorkshopSprite
              key={chair.id}
              src={sprite.src}
              x={chair.x - sprite.w / 2}
              y={chair.y - sprite.h / 2}
              w={sprite.w}
              h={sprite.h}
              worldW={worldW}
              worldH={worldH}
              zClassName="z-[35]"
            />
          );
        })}

        {/* Layer 5B: Front-Seated Rear-Facing Customizable Avatars (z-40) */}
        {!isEmpty && frontMembers.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-40">
            {frontMembers.map((item) => (
              <WorkshopMemberAvatar
                key={item.member.id}
                member={item.member}
                facing={item.seat.facing}
                position={{
                  x: Number(((item.seat.x / worldW) * 100).toFixed(3)),
                  y: Number(((item.seat.y / worldH) * 100).toFixed(3)),
                }}
                isCurrentUser={
                  Boolean(currentUserId) && item.member.id === currentUserId
                }
              />
            ))}
          </div>
        )}

        {/* Layer 3E: Split Foreground Chair Backrests (z-[45], hugs lower waist only) */}
        {frontFacingChairs
          .filter((chair) => chair.isOccupied)
          .map((chair) => {
            const sprite = getChairSprite("up", chair.variant);
            return (
              <WorkshopSprite
                key={`${chair.id}-backrest`}
                src={getFrontBackrestSprite(chair.variant)}
                x={chair.x - sprite.w / 2}
                y={chair.y - sprite.h / 2 + 4}
                w={sprite.w}
                h={sprite.h}
                worldW={worldW}
                worldH={worldH}
                clipPath="inset(36% 0 0 0)"
                zClassName="z-[45]"
              />
            );
          })}

        {/* Layer 6A: Approved Minimalist Warm Off-White Zone Labels (z-[55]) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[55]"
        >
          {BASE_WORKSHOP_ZONE_LABELS.map((zone) => (
            <div
              key={zone.id}
              data-workshop-zone-label={zone.id}
              style={{
                left: `${((zone.x / worldW) * 100).toFixed(2)}%`,
                top: `${((zone.y / worldH) * 100).toFixed(2)}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[4px] border border-[#C9A892]/80 bg-[#FBF5EE]/88 px-1 py-0 text-[6px] font-semibold tracking-wide whitespace-nowrap text-[#5B4032] backdrop-blur-[1px] sm:px-2 sm:py-[2px] sm:text-[9px]"
            >
              {zone.label}
            </div>
          ))}
        </div>

        {/* Layer 6B: Refined Compact Member Nameplates (z-[60]) */}
        {!isEmpty && (
          <div className="pointer-events-none absolute inset-0 z-[60]">
            {placed.map((item) => {
              const isCurrentUser =
                Boolean(currentUserId) && item.member.id === currentUserId;
              const labelY =
                item.seat.nameplatePlacement === "above"
                  ? item.seat.y - 30
                  : item.seat.chairY + 26;

              return (
                <WorkshopMemberNameplate
                  key={item.member.id}
                  member={item.member}
                  placement={item.seat.nameplatePlacement}
                  position={{
                    x: Number(((item.seat.x / worldW) * 100).toFixed(3)),
                    y: Number(((labelY / worldH) * 100).toFixed(3)),
                  }}
                  density={density}
                  isCurrentUser={isCurrentUser}
                  isHighlighted={isCurrentUser && isCurrentUserHighlighted}
                />
              );
            })}
          </div>
        )}

        {/* Empty / Closed workshop overlay */}
        {isEmpty && (
          <div className="absolute inset-0 z-[180] flex items-center justify-center bg-background/70 p-4 backdrop-blur-[1px]">
            <div className="w-full max-w-xs space-y-2 rounded-xl border border-border bg-card p-5 text-center shadow-xs">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Users className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {status === "closed"
                  ? "Atölye şu anda kapalı."
                  : "Şu anda görünen üye yok."}
              </p>
              <p className="text-xs text-muted-foreground">
                {status === "closed"
                  ? "Yeni çalışma oturumu açıldığında görünür üyeler burada yer alacaktır."
                  : "Atölyede görünür olmayı seçen aktif üyeler burada yer alır."}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
