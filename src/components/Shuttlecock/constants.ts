import BirdieBack from "./svg/birdie-back";
import BirdieTop from "./svg/birdie-top";
import BirdieSide from "./svg/birdie-side";
import BirdieQuarter from "./svg/birdie-quarter";
import Birdie3Quarter from "./svg/birdie-3-quarter";
// Court dimensions: (i am using a conversion of 32px/ft)
// from post to service line: 6.5 ft (182px)
// full court length: 44 ft (1232px)
// singles court width: 17 ft (476px)
export const CourtDimensions = {
    // number of pixels between court and end of game window
    spaceToWall: 56,
    service: 182, // service line to post
    width: 1232, // court length
    height: 476, // court width
    lineWidth: 4
}

export const FloorColor = "#ee9f27";

export const ScoreToWin = 11;

// amount of milliseconds to show messages
export const MessageTime = 1_500;

// avatar size in pixels
export const AvatarSize = 104;
export const BirdieSize = 32;
export const CrosshairSize = 36;

// size multiplier that is considered too high up to hit
export const BirdieTooHigh = 3;

// message shown when the game reaches an impossible state and the point is replayed
export const LetMessage = "Play a let";
// how far (in pixels) past the court edges the birdie or players may be before the point is
// replayed as a let. Legitimate shots land at most spaceToWall past the edge, so this leaves slack.
export const LetMargin = CourtDimensions.spaceToWall * 2;
// largest birdie size multiplier that could ever be legitimate (the height curve peaks around 3.4)
export const LetMaxBirdieSize = 10;
// longest a rally may go without a hit or a new destination before it is treated as stuck (ms)
export const RallyTimeout = 10_000;

// interval between attempted swings
export const SwingInterval = 300;

export const PlayerProperties = {
    // number of pixels to move every interval
    displacement: 25,
    // number of milliseconds between next displacement
    interval: 12,
    swingRange: 200
};

export const BirdieProperties = {
    displacement: 15,
    interval: 12,
}

export const OpponentProperties = {
    // reaction time in milliseconds
    reactionTime: 100,
    displacement: 15,
    interval: 12,
    swingRange: 100
}


export type Position = {
    x: number;
    y: number;
}

// some service positions

export const ServicePositions = {
    // even score
    0: {
        player: {
            x: CourtDimensions.width/2 - CourtDimensions.service*2,
            y: CourtDimensions.height/2 + AvatarSize/2
        },
        opponent: {
            x: CourtDimensions.width/2 + CourtDimensions.service*2,
            y: CourtDimensions.height/2 - AvatarSize/2
        }
    },
    1: {
        player: {
            x: CourtDimensions.width/2 - CourtDimensions.service*2,
            y: CourtDimensions.height/2 - AvatarSize/2
        },
        opponent: {
            x: CourtDimensions.width/2 + CourtDimensions.service*2,
            y: CourtDimensions.height/2 + AvatarSize/2
        }
    }
}

export enum Stage {
    Up = "up",
    Rise = "rise",
    Middle = "middle",
    Set = "set",
    Down = "down"
}

export const BirdieStages = {
    'up': BirdieTop,
    'rise': BirdieQuarter,
    'middle': BirdieSide,
    'set': Birdie3Quarter,
    'down': BirdieBack
}