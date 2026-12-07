import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Dumbbell,
  Utensils,
  TrendingUp,
  Sparkles,
  Settings,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Check,
  Clock,
  Droplets,
  Footprints,
  Search,
  Trash2,
  Camera,
  Lock,
  Send,
  Play,
  Pause,
  RotateCcw,
  X,
  Download,
  RefreshCw,
  CheckCircle2,
  Moon,
  ExternalLink,
  AlertTriangle,
  BookOpen,
  Wind,
  ArrowRight,
  Sliders,
  Info,
  ShieldCheck,
  User
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

// ============================================================================
// 1. CONSTANTS, BASELINE PROFILE & COMPLETE 34-EXERCISE TUTORIAL DATABASE
// ============================================================================

const STORAGE_KEY = 'vtaper_v3_state';

const DEFAULT_PROFILE = {
  age: 19,
  heightCm: 160,
  weightKg: 64.0,
  trainingHistory: '1.5+ yrs intermittent',
  equipment: 'Dumbbells, Cables & Machines',
  availability: '6 Days/Week · PPL × 2',
  goal: 'V-Taper & Body Recomposition',
  trainingPhase: 'standard', // 'standard' (1-2 RIR) | 'return_from_break' (First 2 Wks: -1 set, ~3 RIR)
};

const DEFAULT_TARGETS = {
  calories: 2050, // Range: 2,000–2,100 kcal
  protein: 130,   // Range: 110–140 g
  fat: 58,        // Range: 50–65 g
  waterMl: 3000,  // 3.0 L
  steps: 9000,    // 8,000–10,000
  sleepHours: 8,  // 7–9 hrs
  cardioSessionsPerWeek: 3, // 20–25 min incline walk, 3x/wk
};

// Complete 6-Day PPL × 2 Split + Sunday Rest with tailored 4-phase coaching for every exercise
const WORKOUT_SPLIT = [
  {
    id: 'mon', dayIndex: 1, dayShort: 'MON', dayName: 'Monday',
    title: 'Push A', focus: 'Upper Chest Focus', duration: '60–75 min', isRest: false,
    exercises: [
      {
        id: 'incline_db_press', name: 'Incline Dumbbell Press',
        sets: 3, repMin: 6, repMax: 10, repLabel: '6–10', restSec: 90,
        equipment: 'Dumbbells · 30° Bench', primary: 'Upper Chest', secondary: 'Front Delts, Triceps',
        focusGroup: 'upper_chest', tempo: '3-1-1-0',
        breathing: 'Inhale on 3s descent · Exhale forcefully on drive',
        phases: [
          { title: 'Setup', cue: 'Set bench to 30° incline. Plant feet flat, retract shoulder blades into pad, and stack wrists directly over elbows.' },
          { title: 'Lower / Eccentric', cue: 'Lower dumbbells over 3 seconds with elbows tucked ~45° from torso until you feel a deep upper-pec stretch.' },
          { title: 'Peak / Pause', cue: 'Hold a controlled 1-second pause at the bottom with chest proud—zero bouncing off the ribcage.' },
          { title: 'Drive / Concentric', cue: 'Press dumbbells up and slightly inward along a smooth arc, stopping just shy of clanging them together.' }
        ],
        mistakes: ['Setting bench to 45°+ (shifts load away from upper pecs onto front delts).', 'Flaring elbows to 90° and bouncing out of the bottom.'],
        vTaperImpact: 'Builds the clavicular upper-chest shelf that frames the shoulders and creates thickness from the front.'
      },
      {
        id: 'machine_chest_press', name: 'Machine Chest Press',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Chest Press Machine', primary: 'Mid & Upper Chest', secondary: 'Triceps, Front Delts',
        focusGroup: 'upper_chest', tempo: '3-1-1-0',
        breathing: 'Inhale during controlled return · Exhale as you press',
        phases: [
          { title: 'Setup', cue: 'Adjust seat height so handles align directly with mid-chest. Pin shoulder blades back and down.' },
          { title: 'Lower / Eccentric', cue: 'Control the handles back for 3 seconds until elbows reach just behind torso line for a full stretch.' },
          { title: 'Peak / Pause', cue: 'Brief 1-second pause in the stretched position without letting the weight stack rest.' },
          { title: 'Drive / Concentric', cue: 'Drive forward smoothly until elbows are nearly straight while keeping shoulders pinned to the pad.' }
        ],
        mistakes: ['Letting shoulders protract forward at lockout.', 'Slamming the weight stack between repetitions.'],
        vTaperImpact: 'High-stability pressing allows safe proximity to 1–2 RIR for dense chest hypertrophy.'
      },
      {
        id: 'seated_db_shoulder_press', name: 'Seated Dumbbell Shoulder Press',
        sets: 2, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Dumbbells · High Bench', primary: 'Front & Side Delts', secondary: 'Triceps, Upper Chest',
        focusGroup: 'side_delts', tempo: '3-0-1-0',
        breathing: 'Inhale on descent · Exhale as you press overhead',
        phases: [
          { title: 'Setup', cue: 'Set bench one notch below vertical (~80°). Position elbows ~30° forward of your torso (scapular plane).' },
          { title: 'Lower / Eccentric', cue: 'Lower dumbbells under a 3-second tempo until handles reach ear/chin level.' },
          { title: 'Peak / Pause', cue: 'Keep forearms vertical and core braced tight against the backrest at the bottom.' },
          { title: 'Drive / Concentric', cue: 'Press smoothly overhead along a vertical path without shrugging traps or arching your lower back.' }
        ],
        mistakes: ['Excessive lumbar arch turning it into an incline press.', 'Flaring elbows straight out to 90°.'],
        vTaperImpact: 'Adds 3D fullness to the anterior and medial deltoids to broaden the upper frame.'
      },
      {
        id: 'cable_lateral_raises', name: 'Cable Lateral Raises',
        sets: 4, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Single Cable Pulley', primary: 'Side Delts', secondary: 'Upper Traps',
        focusGroup: 'side_delts', tempo: '2-1-1-1',
        breathing: 'Exhale on abduction sweep · Inhale on controlled return',
        phases: [
          { title: 'Setup', cue: 'Set pulley to wrist/hip height. Stand sideways to the stack, brace with free hand, grip across body.' },
          { title: 'Lower / Eccentric', cue: 'Control the cable back across your hip for 2–3 seconds, maintaining constant tension at the bottom.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second at shoulder height with soft elbow and neutral wrist.' },
          { title: 'Drive / Concentric', cue: 'Sweep arm out toward the opposite wall in the scapular plane—do not shrug the shoulder.' }
        ],
        mistakes: ['Shrugging upper traps to heave the weight.', 'Swinging torso away from the stack for momentum.'],
        vTaperImpact: 'The #1 width-builder for V-taper—constant cable tension directly widens shoulder-to-waist proportion.'
      },
      {
        id: 'rope_triceps_pushdown', name: 'Rope Triceps Pushdown',
        sets: 3, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'High Cable · Rope', primary: 'Triceps (Lateral Head)', secondary: 'Forearms',
        focusGroup: 'upper_chest', tempo: '2-1-1-0',
        breathing: 'Exhale on downward extension · Inhale on controlled rise',
        phases: [
          { title: 'Setup', cue: 'Hinge slightly forward at the hips and pin upper arms tightly beside your ribs.' },
          { title: 'Lower / Eccentric', cue: 'Allow forearms to rise cleanly until they meet biceps while elbows stay completely fixed.' },
          { title: 'Peak / Pause', cue: 'Spread the rope ends slightly at full elbow extension and squeeze triceps for 1 full second.' },
          { title: 'Drive / Concentric', cue: 'Extend elbows forcefully downward without letting shoulders roll forward.' }
        ],
        mistakes: ['Letting elbows drift forward or flare wide.', 'Leaning over the rope to press with bodyweight.'],
        vTaperImpact: 'Develops the outer lateral triceps head for sharper arm sweep next to wide delts.'
      },
      {
        id: 'overhead_cable_triceps_ext', name: 'Overhead Cable Triceps Extension',
        sets: 2, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'Cable · Rope', primary: 'Triceps (Long Head)', secondary: 'Core',
        focusGroup: 'upper_chest', tempo: '3-1-1-0',
        breathing: 'Inhale into deep stretch · Exhale on extension',
        phases: [
          { title: 'Setup', cue: 'Set pulley at hip/chest height, face away in a staggered stance, and bring rope overhead.' },
          { title: 'Lower / Eccentric', cue: 'Bend elbows deeply behind your head over 3 seconds for maximum long-head stretch.' },
          { title: 'Peak / Pause', cue: 'Hold a brief stretch behind the head without letting elbows flare outward.' },
          { title: 'Drive / Concentric', cue: 'Extend forearms cleanly forward/upward to full lockout while keeping ribs braced down.' }
        ],
        mistakes: ['Hyperextending the lower back.', 'Flaring elbows wide apart on every rep.'],
        vTaperImpact: 'Targets the largest head of the triceps in a stretched position for balanced upper-arm mass.'
      }
    ]
  },
  {
    id: 'tue', dayIndex: 2, dayShort: 'TUE', dayName: 'Tuesday',
    title: 'Pull A', focus: 'Lat Width', duration: '60–75 min', isRest: false,
    exercises: [
      {
        id: 'lat_pulldown', name: 'Lat Pulldown',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Lat Pulldown Machine', primary: 'Lats (Width)', secondary: 'Biceps, Rear Delts',
        focusGroup: 'lats', tempo: '3-1-1-1',
        breathing: 'Exhale on pull down · Inhale on full overhead stretch',
        phases: [
          { title: 'Setup', cue: 'Lock thighs tightly under knee pad. Grip bar slightly wider than shoulder width with a ~10° torso lean.' },
          { title: 'Lower / Eccentric', cue: 'Control the bar all the way back up for 3 seconds until lats reach a full overhead stretch.' },
          { title: 'Peak / Pause', cue: 'Pause 1 second with bar at upper chest/clavicle, elbows driven straight down toward ribs.' },
          { title: 'Drive / Concentric', cue: 'Depress shoulder blades first, then pull through your elbows—not your hands.' }
        ],
        mistakes: ['Leaning far backward to turn it into a horizontal row.', 'Cutting the top overhead stretch short.'],
        vTaperImpact: 'Primary vertical pull for expanding upper and outer lat width.'
      },
      {
        id: 'single_arm_cable_lat_pulldown', name: 'Single-arm Cable Lat Pulldown',
        sets: 3, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 60,
        equipment: 'High Cable · D-Handle', primary: 'Lats (Lower & Outer)', secondary: 'Biceps',
        focusGroup: 'lats', tempo: '3-1-1-1',
        breathing: 'Exhale as elbow drives to hip · Inhale on overhead reach',
        phases: [
          { title: 'Setup', cue: 'Kneel or sit directly in line with the high cable. Use a neutral grip and brace free hand on thigh.' },
          { title: 'Lower / Eccentric', cue: 'Reach smoothly overhead for 3 seconds to lengthen the lat completely.' },
          { title: 'Peak / Pause', cue: 'Squeeze elbow tightly toward your hip pocket for 1 second with a slight lateral torso crunch.' },
          { title: 'Drive / Concentric', cue: 'Drive elbow straight down along your side—stop when elbow aligns with torso.' }
        ],
        mistakes: ['Pulling elbow far behind the body (shifts tension to rear delt).', 'Rotating torso excessively.'],
        vTaperImpact: 'Isolates each lat independently to fix asymmetries and carve the lower lat sweep into the waist.'
      },
      {
        id: 'chest_supported_row', name: 'Chest-supported Row',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Row Machine / Incline Bench', primary: 'Mid Back & Rhomboids', secondary: 'Lats, Rear Delts',
        focusGroup: 'lats', tempo: '3-1-1-1',
        breathing: 'Exhale on row · Inhale on scapular protraction',
        phases: [
          { title: 'Setup', cue: 'Glue chest firmly to the pad so lower-back momentum is completely removed.' },
          { title: 'Lower / Eccentric', cue: 'Lower slowly for 3 seconds and allow shoulder blades to protract forward for a full mid-back stretch.' },
          { title: 'Peak / Pause', cue: 'Squeeze shoulder blades cleanly together for 1 full second at peak contraction.' },
          { title: 'Drive / Concentric', cue: 'Pull elbows back smoothly without shrugging shoulders toward ears.' }
        ],
        mistakes: ['Lifting chest off the pad to cheat the load.', 'Using biceps with jerky momentum.'],
        vTaperImpact: 'Adds upper-back density and posture alignment without taxing lower-back recovery.'
      },
      {
        id: 'reverse_pec_deck', name: 'Reverse Pec Deck',
        sets: 3, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Pec Deck Machine', primary: 'Rear Delts', secondary: 'Mid Traps, Rhomboids',
        focusGroup: 'side_delts', tempo: '2-1-1-1',
        breathing: 'Exhale as arms sweep wide · Inhale on controlled return',
        phases: [
          { title: 'Setup', cue: 'Set seat so handles align with shoulder height. Keep elbows nearly straight and palms facing inward.' },
          { title: 'Lower / Eccentric', cue: 'Control handles back together over 2–3 seconds without letting the stack clank.' },
          { title: 'Peak / Pause', cue: 'Stop when arms align with your torso—hold 1 second strictly on the rear delts.' },
          { title: 'Drive / Concentric', cue: 'Sweep hands outward in a wide arc rather than pinching shoulder blades hard together.' }
        ],
        mistakes: ['Over-retracting scapulae so mid-traps steal the load.', 'Bending elbows into a row.'],
        vTaperImpact: 'Rounds out the back of the shoulder cap so your V-taper looks wide from side and rear views.'
      },
      {
        id: 'db_biceps_curls', name: 'Dumbbell Biceps Curls',
        sets: 3, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 60,
        equipment: 'Dumbbells', primary: 'Biceps', secondary: 'Forearms',
        focusGroup: 'lats', tempo: '3-0-1-1',
        breathing: 'Exhale on curl · Inhale on 3s lowering',
        phases: [
          { title: 'Setup', cue: 'Stand tall with elbows pinned slightly in front of your ribs and palms facing forward.' },
          { title: 'Lower / Eccentric', cue: 'Lower dumbbells strictly over 3 seconds to full elbow extension.' },
          { title: 'Peak / Pause', cue: 'Supinate wrists (pinkies slightly up) and squeeze biceps for 1 second at the top.' },
          { title: 'Drive / Concentric', cue: 'Curl smoothly without swinging hips or letting elbows shoot backward.' }
        ],
        mistakes: ['Using lower-back swing to initiate the curl.', 'Stopping halfway down before full extension.'],
        vTaperImpact: 'Provides proportional upper-arm thickness to match broad shoulders and lats.'
      },
      {
        id: 'hammer_curls', name: 'Hammer Curls',
        sets: 2, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'Dumbbells', primary: 'Brachialis & Forearms', secondary: 'Biceps',
        focusGroup: 'lats', tempo: '2-0-1-1',
        breathing: 'Exhale on curl · Inhale on descent',
        phases: [
          { title: 'Setup', cue: 'Hold dumbbells in a strict neutral (thumbs-up) grip at your sides.' },
          { title: 'Lower / Eccentric', cue: 'Control dumbbells down to full extension without bouncing.' },
          { title: 'Peak / Pause', cue: 'Pause 1 second at the top with wrists kept completely neutral.' },
          { title: 'Drive / Concentric', cue: 'Curl straight toward the front of your shoulders with pinned elbows.' }
        ],
        mistakes: ['Twisting wrists into supination.', 'Swinging torso.'],
        vTaperImpact: 'Builds brachialis and forearm density for thicker-looking arms from the front.'
      }
    ]
  },
  {
    id: 'wed', dayIndex: 3, dayShort: 'WED', dayName: 'Wednesday',
    title: 'Legs A + Abs', focus: 'Quads & Core', duration: '65–80 min', isRest: false,
    exercises: [
      {
        id: 'hack_squat', name: 'Hack Squat / Leg Press',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 120,
        equipment: 'Hack Squat / Leg Press', primary: 'Quads', secondary: 'Glutes',
        focusGroup: 'abs', tempo: '3-1-1-0',
        breathing: 'Inhale & brace before descent · Exhale on drive',
        phases: [
          { title: 'Setup', cue: 'Place feet shoulder-width and lower on the platform to maximize knee flexion. Glue lower back to pad.' },
          { title: 'Lower / Eccentric', cue: 'Descend smoothly for 3 seconds until hamstrings approach calves if mobility permits.' },
          { title: 'Peak / Pause', cue: 'Pause 1 second at the bottom with heels flat—zero bouncing.' },
          { title: 'Drive / Concentric', cue: 'Drive evenly through whole foot, stopping just shy of aggressive knee lockout.' }
        ],
        mistakes: ['Heels lifting off the sled at the bottom.', 'Knees caving inward during the drive.'],
        vTaperImpact: 'Develops quad sweep for balanced X-frame athletic proportion.'
      },
      {
        id: 'romanian_deadlift', name: 'Romanian Deadlift',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 120,
        equipment: 'Dumbbells / Barbell', primary: 'Hamstrings & Glutes', secondary: 'Lower Back, Forearms',
        focusGroup: 'abs', tempo: '3-1-1-0',
        breathing: 'Inhale & brace at top · Exhale through lockout',
        phases: [
          { title: 'Setup', cue: 'Stand hip-width, engage lats to keep weights close to thighs, lock a soft 15° knee bend.' },
          { title: 'Lower / Eccentric', cue: 'Push hips straight back for 3 seconds until you feel a deep hamstring stretch (around mid-shin).' },
          { title: 'Peak / Pause', cue: 'Pause 1 second in the stretched position with spine completely neutral.' },
          { title: 'Drive / Concentric', cue: 'Drive hips forward smoothly to stand tall without hyperextending the lower back.' }
        ],
        mistakes: ['Rounding lumbar spine to chase extra depth.', 'Bending knees further on the way down.'],
        vTaperImpact: 'Strengthens posterior chain and core bracing for heavy compound progression.'
      },
      {
        id: 'leg_extension', name: 'Leg Extension',
        sets: 2, repMin: 12, repMax: 15, repLabel: '12–15', restSec: 60,
        equipment: 'Leg Extension Machine', primary: 'Quads (Rectus Femoris)', secondary: 'None',
        focusGroup: 'abs', tempo: '3-0-1-1',
        breathing: 'Exhale on extension · Inhale on controlled descent',
        phases: [
          { title: 'Setup', cue: 'Align knee joint with machine pivot axis and pull yourself firmly into the seat using side handles.' },
          { title: 'Lower / Eccentric', cue: 'Lower pad slowly over 3 seconds into full knee flexion.' },
          { title: 'Peak / Pause', cue: 'Hold full quad contraction for 1 full second at the top.' },
          { title: 'Drive / Concentric', cue: 'Extend knees smoothly without kicking the pad with momentum.' }
        ],
        mistakes: ['Lifting hips off the seat.', 'Dropping the weight quickly.'],
        vTaperImpact: 'Isolates quad definition cleanly with zero systemic fatigue.'
      },
      {
        id: 'seated_leg_curl', name: 'Seated Leg Curl',
        sets: 3, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'Seated Leg Curl Machine', primary: 'Hamstrings', secondary: 'Calves',
        focusGroup: 'abs', tempo: '3-0-1-1',
        breathing: 'Exhale on curl · Inhale on extension',
        phases: [
          { title: 'Setup', cue: 'Lock lap pad tightly over thighs so hips cannot shift; align ankle pad just above heels.' },
          { title: 'Lower / Eccentric', cue: 'Control the return over 3 seconds all the way to full knee extension.' },
          { title: 'Peak / Pause', cue: 'Squeeze heels underneath the seat for 1 full second.' },
          { title: 'Drive / Concentric', cue: 'Curl forcefully through hamstrings while staying pinned to the backrest.' }
        ],
        mistakes: ['Loose lap pad allowing hips to lift.', 'Rushing the eccentric phase.'],
        vTaperImpact: 'Trains hamstrings in a lengthened hip-flexed position for balanced lower-body aesthetics.'
      },
      {
        id: 'standing_calf_raises', name: 'Standing Calf Raises',
        sets: 3, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Calf Machine / Smith', primary: 'Calves (Gastrocnemius)', secondary: 'Soleus',
        focusGroup: 'abs', tempo: '2-2-1-1',
        breathing: 'Inhale into deep stretch · Exhale on press up',
        phases: [
          { title: 'Setup', cue: 'Place balls of feet on block edge with knees straight (not locked hyperextended).' },
          { title: 'Lower / Eccentric', cue: 'Lower heels into a deep bottom stretch over 2 seconds.' },
          { title: 'Peak / Pause', cue: 'Pause 2 full seconds at the bottom (eliminates Achilles bounce), then 1s at the top.' },
          { title: 'Drive / Concentric', cue: 'Press straight up onto the big-toe mound as high as possible.' }
        ],
        mistakes: ['Bouncing rapidly out of the bottom.', 'Cutting range of motion in half.'],
        vTaperImpact: 'Completes lower-leg symmetry.'
      },
      {
        id: 'cable_crunch', name: 'Cable Crunch',
        sets: 3, repMin: 12, repMax: 15, repLabel: '12–15', restSec: 60,
        equipment: 'High Cable · Rope', primary: 'Abs (Rectus Abdominis)', secondary: 'Obliques',
        focusGroup: 'abs', tempo: '2-0-1-1',
        breathing: 'Exhale completely on crunch · Inhale on unfurl',
        phases: [
          { title: 'Setup', cue: 'Kneel below high pulley, hold rope tightly beside temples, and lock hips stationary.' },
          { title: 'Lower / Eccentric', cue: 'Unfurl spine slowly back to slight extension without sitting hips back.' },
          { title: 'Peak / Pause', cue: 'Exhale all air and squeeze abs hard for 1 second with ribcage curled toward pelvis.' },
          { title: 'Drive / Concentric', cue: 'Flex your spine downward—do not pull the rope with your arms.' }
        ],
        mistakes: ['Hinging at hips with a flat back (works hip flexors, not abs).', 'Pulling with arms.'],
        vTaperImpact: 'Progressively overloads abdominal blocks so your midsection pops as body fat drops.'
      },
      {
        id: 'hanging_knee_raises', name: 'Hanging Knee Raises',
        sets: 2, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'Pull-up Bar / Chair', primary: 'Lower Abs', secondary: 'Hip Flexors, Forearms',
        focusGroup: 'abs', tempo: '2-0-1-1',
        breathing: 'Exhale as pelvis curls up · Inhale on descent',
        phases: [
          { title: 'Setup', cue: 'Hang stably with shoulders slightly depressed to stop body swing.' },
          { title: 'Lower / Eccentric', cue: 'Lower knees slowly under control without swinging backward.' },
          { title: 'Peak / Pause', cue: 'Pause 1 second with pelvis actively curled upward toward your ribs.' },
          { title: 'Drive / Concentric', cue: 'Tuck knees and curl your lower back/pelvis upward—not just lifting thighs to 90°.' }
        ],
        mistakes: ['Using body swing for momentum.', 'Failing to curl the pelvis at the top.'],
        vTaperImpact: 'Sharpens lower abdominal definition without widening the obliques.'
      }
    ]
  },
  {
    id: 'thu', dayIndex: 4, dayShort: 'THU', dayName: 'Thursday',
    title: 'Push B', focus: 'Shoulder Width', duration: '60–75 min', isRest: false,
    exercises: [
      {
        id: 'incline_machine_chest_press', name: 'Incline Machine Chest Press',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Incline Chest Machine', primary: 'Upper Chest', secondary: 'Front Delts, Triceps',
        focusGroup: 'upper_chest', tempo: '3-1-1-0',
        breathing: 'Inhale on descent · Exhale on drive',
        phases: [
          { title: 'Setup', cue: 'Adjust seat so handles track across the upper-pec line; pin shoulder blades back.' },
          { title: 'Lower / Eccentric', cue: 'Lower for 3 seconds into a deep upper-chest stretch.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second at the bottom without resting the stack.' },
          { title: 'Drive / Concentric', cue: 'Press smoothly without rolling shoulders forward.' }
        ],
        mistakes: ['Using partial reps.', 'Letting shoulders round off the backrest.'],
        vTaperImpact: 'Second weekly upper-chest stimulus to build clavicular fullness.'
      },
      {
        id: 'machine_shoulder_press', name: 'Machine Shoulder Press',
        sets: 2, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Shoulder Press Machine', primary: 'Front & Side Delts', secondary: 'Triceps',
        focusGroup: 'side_delts', tempo: '3-0-1-0',
        breathing: 'Inhale on lower · Exhale on press',
        phases: [
          { title: 'Setup', cue: 'Set seat so handles start at ear level. Use neutral grip if available.' },
          { title: 'Lower / Eccentric', cue: 'Control handles down over 3 seconds to ear level without resting stack.' },
          { title: 'Peak / Pause', cue: 'Keep core braced flat against the backrest.' },
          { title: 'Drive / Concentric', cue: 'Drive smoothly overhead stopping just shy of aggressive lockout.' }
        ],
        mistakes: ['Arching lower back off pad.', 'Shortening bottom range of motion.'],
        vTaperImpact: 'Builds overhead pressing strength and deltoid cap density.'
      },
      {
        id: 'db_lateral_raises', name: 'Dumbbell Lateral Raises',
        sets: 4, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Dumbbells', primary: 'Side Delts', secondary: 'Upper Traps',
        focusGroup: 'side_delts', tempo: '2-0-1-1',
        breathing: 'Exhale on raise · Inhale on controlled descent',
        phases: [
          { title: 'Setup', cue: 'Stand tall with a slight ~10° forward lean and dumbbells at sides.' },
          { title: 'Lower / Eccentric', cue: 'Lower slowly for 2–3 seconds without letting dumbbells bang against thighs.' },
          { title: 'Peak / Pause', cue: 'Pause briefly at shoulder height with neutral wrists.' },
          { title: 'Drive / Concentric', cue: 'Raise in the scapular plane (~30° forward of sides), pushing outward toward walls.' }
        ],
        mistakes: ['Swinging dumbbells up with hip momentum.', 'Shrugging traps toward ears.'],
        vTaperImpact: 'High-volume lateral delt work directly expands shoulder width.'
      },
      {
        id: 'cable_lateral_raises_b', name: 'Cable Lateral Raises',
        sets: 2, repMin: 15, repMax: 20, repLabel: '15–20', restSec: 60,
        equipment: 'Single Cable Pulley', primary: 'Side Delts', secondary: 'Upper Traps',
        focusGroup: 'side_delts', tempo: '2-0-1-1',
        breathing: 'Steady rhythmic exhale on each sweep',
        phases: [
          { title: 'Setup', cue: 'Set pulley to wrist height for a high-rep side-delt width finisher.' },
          { title: 'Lower / Eccentric', cue: 'Control every eccentric without letting the weight stack rest.' },
          { title: 'Peak / Pause', cue: 'Brief squeeze at shoulder height with soft elbow.' },
          { title: 'Drive / Concentric', cue: 'Sweep cleanly out to the side with zero torso swing.' }
        ],
        mistakes: ['Going too heavy and losing strict isolation.', 'Leaning excessively away from stack.'],
        vTaperImpact: 'Metabolic finisher pushing side-delt weekly volume to 10 direct sets.'
      },
      {
        id: 'pec_deck', name: 'Pec Deck',
        sets: 2, repMin: 12, repMax: 15, repLabel: '12–15', restSec: 60,
        equipment: 'Pec Deck Fly Machine', primary: 'Chest (Adduction)', secondary: 'Front Delts',
        focusGroup: 'upper_chest', tempo: '3-1-1-1',
        breathing: 'Exhale as arms meet · Inhale into stretch',
        phases: [
          { title: 'Setup', cue: 'Set seat so handles align with mid-chest and maintain a slight fixed elbow bend.' },
          { title: 'Lower / Eccentric', cue: 'Open arms slowly over 3 seconds into a controlled chest stretch.' },
          { title: 'Peak / Pause', cue: 'Squeeze biceps across chest for 1 second at the center.' },
          { title: 'Drive / Concentric', cue: 'Bring handles together smoothly while keeping chest proud.' }
        ],
        mistakes: ['Rolling shoulders forward at peak contraction.', 'Over-stretching beyond shoulder mobility.'],
        vTaperImpact: 'Isolates full horizontal adduction for crisp chest separation.'
      },
      {
        id: 'triceps_pushdown_b', name: 'Triceps Pushdown',
        sets: 3, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'High Cable · Bar', primary: 'Triceps', secondary: 'Forearms',
        focusGroup: 'upper_chest', tempo: '2-0-1-1',
        breathing: 'Exhale on extension · Inhale on return',
        phases: [
          { title: 'Setup', cue: 'Lock elbows vertically at ribs with a shoulder-width overhand grip.' },
          { title: 'Lower / Eccentric', cue: 'Control bar upward until forearms meet biceps without elbows drifting.' },
          { title: 'Peak / Pause', cue: 'Squeeze triceps hard for 1 second at full lockout.' },
          { title: 'Drive / Concentric', cue: 'Press bar cleanly down through elbows.' }
        ],
        mistakes: ['Leaning over bar to press with chest.', 'Partial range of motion.'],
        vTaperImpact: 'Maintains balanced pressing strength and arm definition.'
      }
    ]
  },
  {
    id: 'fri', dayIndex: 5, dayShort: 'FRI', dayName: 'Friday',
    title: 'Pull B', focus: 'Back Thickness & Rear Delts', duration: '60–75 min', isRest: false,
    exercises: [
      {
        id: 'pullups', name: 'Pull-ups / Assisted Pull-ups',
        sets: 3, repMin: 6, repMax: 10, repLabel: '6–10', restSec: 120,
        equipment: 'Pull-up Bar / Assisted', primary: 'Lats & Upper Back', secondary: 'Biceps, Core',
        focusGroup: 'lats', tempo: '3-1-1-0',
        breathing: 'Exhale on pull up · Inhale on 3s descent',
        phases: [
          { title: 'Setup', cue: 'Grip slightly wider than shoulder width; start from a controlled dead hang.' },
          { title: 'Lower / Eccentric', cue: 'Lower under strict 3-second control back to full overhead lat stretch.' },
          { title: 'Peak / Pause', cue: 'Bring upper chest toward bar and hold briefly without craning chin.' },
          { title: 'Drive / Concentric', cue: 'Depress shoulder blades first, then drive elbows down toward ribs.' }
        ],
        mistakes: ['Kipping or swinging legs.', 'Stopping halfway down.'],
        vTaperImpact: 'Gold-standard vertical pull for wide lats and relative strength.'
      },
      {
        id: 'seated_cable_row', name: 'Seated Cable Row',
        sets: 3, repMin: 8, repMax: 12, repLabel: '8–12', restSec: 90,
        equipment: 'Seated Cable Row', primary: 'Mid Back & Lats', secondary: 'Biceps, Rear Delts',
        focusGroup: 'lats', tempo: '3-1-1-1',
        breathing: 'Exhale on row · Inhale on forward stretch',
        phases: [
          { title: 'Setup', cue: 'Sit upright with soft knees and chest proud.' },
          { title: 'Lower / Eccentric', cue: 'Control handle forward for 3 seconds allowing shoulder blades to protract.' },
          { title: 'Peak / Pause', cue: 'Pull to lower sternum and squeeze shoulder blades together for 1 second.' },
          { title: 'Drive / Concentric', cue: 'Drive elbows straight back without rocking torso far behind vertical.' }
        ],
        mistakes: ['Excessive lower-back rocking.', 'Shrugging traps toward ears.'],
        vTaperImpact: 'Builds dense mid-back thickness that makes the upper torso look powerful.'
      },
      {
        id: 'close_grip_lat_pulldown', name: 'Close-grip Lat Pulldown',
        sets: 2, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 90,
        equipment: 'Lat Pulldown · V-Bar', primary: 'Lats (Lower Fibers)', secondary: 'Biceps',
        focusGroup: 'lats', tempo: '3-1-1-1',
        breathing: 'Exhale on pull · Inhale on overhead stretch',
        phases: [
          { title: 'Setup', cue: 'Attach neutral V-bar handle and lock thighs tightly under the pad.' },
          { title: 'Lower / Eccentric', cue: 'Extend fully overhead over 3 seconds for a deep lat stretch.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second with V-bar at upper chest and elbows tight to torso.' },
          { title: 'Drive / Concentric', cue: 'Drive elbows straight down in front of torso toward your hips.' }
        ],
        mistakes: ['Leaning far back into a row.', 'Using momentum.'],
        vTaperImpact: 'Emphasizes lower lat sweep tapering cleanly into a narrow waist.'
      },
      {
        id: 'straight_arm_cable_pulldown', name: 'Straight-arm Cable Pulldown',
        sets: 2, repMin: 12, repMax: 15, repLabel: '12–15', restSec: 60,
        equipment: 'High Cable · Bar/Rope', primary: 'Lats (Isolation)', secondary: 'Triceps Long Head, Core',
        focusGroup: 'lats', tempo: '3-0-1-1',
        breathing: 'Exhale on sweep down · Inhale on reach overhead',
        phases: [
          { title: 'Setup', cue: 'Step back from high pulley, hinge slightly at hips, lock a soft bend in elbows.' },
          { title: 'Lower / Eccentric', cue: 'Control bar back overhead for 3 seconds until lats are deeply stretched.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second with bar at thighs, squeezing lats hard.' },
          { title: 'Drive / Concentric', cue: 'Sweep bar down in a wide arc using strictly shoulder extension.' }
        ],
        mistakes: ['Bending/straightening elbows like a triceps pushdown.', 'Standing too upright.'],
        vTaperImpact: 'Pure lat isolation without biceps fatigue.'
      },
      {
        id: 'rear_delt_cable_fly', name: 'Rear Delt Cable Fly',
        sets: 3, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Dual Cable Crossover', primary: 'Rear Delts', secondary: 'Mid Traps',
        focusGroup: 'side_delts', tempo: '2-0-1-1',
        breathing: 'Exhale as arms open · Inhale on return',
        phases: [
          { title: 'Setup', cue: 'Set cables to shoulder height, grip rubber balls (no handles), cross arms in front.' },
          { title: 'Lower / Eccentric', cue: 'Control cables back to crossed position over 2–3 seconds.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second with arms aligned along a ~45° rear angle.' },
          { title: 'Drive / Concentric', cue: 'Sweep arms outward/back with soft elbows—keep traps relaxed.' }
        ],
        mistakes: ['Using too much weight and shrugging traps.', 'Bending elbows into a row.'],
        vTaperImpact: 'Completes 3D shoulder development and upper-back posture.'
      },
      {
        id: 'ez_bar_cable_curls', name: 'EZ-bar / Cable Curls',
        sets: 3, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 60,
        equipment: 'EZ-Bar / Low Cable', primary: 'Biceps', secondary: 'Forearms',
        focusGroup: 'lats', tempo: '3-0-1-1',
        breathing: 'Exhale on curl · Inhale on 3s lowering',
        phases: [
          { title: 'Setup', cue: 'Grip EZ-bar at shoulder width with elbows pinned slightly ahead of ribs.' },
          { title: 'Lower / Eccentric', cue: 'Lower strictly over 3 seconds to full elbow extension.' },
          { title: 'Peak / Pause', cue: 'Squeeze biceps hard for 1 second at top.' },
          { title: 'Drive / Concentric', cue: 'Curl smoothly without leaning back.' }
        ],
        mistakes: ['Swinging torso backward.', 'Cutting bottom stretch short.'],
        vTaperImpact: 'Directly overloads biceps mass with joint-friendly wrist angle.'
      }
    ]
  },
  {
    id: 'sat', dayIndex: 6, dayShort: 'SAT', dayName: 'Saturday',
    title: 'Legs B + Abs', focus: 'Hamstrings & Balanced Legs', duration: '65–80 min', isRest: false,
    exercises: [
      {
        id: 'leg_press_b', name: 'Leg Press',
        sets: 3, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 120,
        equipment: '45° Leg Press', primary: 'Quads & Glutes', secondary: 'Hamstrings',
        focusGroup: 'abs', tempo: '3-1-1-0',
        breathing: 'Inhale on descent · Exhale on press',
        phases: [
          { title: 'Setup', cue: 'Feet mid-to-high on sled at shoulder width; keep lower back glued to pad.' },
          { title: 'Lower / Eccentric', cue: 'Lower sled over 3 seconds as deep as possible without hips curling off seat.' },
          { title: 'Peak / Pause', cue: 'Brief 1-second pause at bottom without bouncing.' },
          { title: 'Drive / Concentric', cue: 'Press evenly through full foot, stopping shy of knee snap.' }
        ],
        mistakes: ['Lower back peeling off seat at bottom.', 'Aggressive knee lockout.'],
        vTaperImpact: 'Maintains balanced lower-body mass without spinal fatigue.'
      },
      {
        id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat',
        sets: 2, repMin: 8, repMax: 10, repLabel: '8–10', restSec: 90,
        equipment: 'Dumbbells · Bench', primary: 'Quads & Glutes', secondary: 'Core, Adductors',
        focusGroup: 'abs', tempo: '3-0-1-0',
        breathing: 'Inhale on descent · Exhale on drive',
        phases: [
          { title: 'Setup', cue: 'Elevate rear foot on bench; lean torso slightly forward over front leg.' },
          { title: 'Lower / Eccentric', cue: 'Drop back knee smoothly toward floor over 3 seconds.' },
          { title: 'Peak / Pause', cue: 'Keep front heel planted and knee tracking cleanly over toes.' },
          { title: 'Drive / Concentric', cue: 'Drive straight up through front mid-foot.' }
        ],
        mistakes: ['Standing too close to bench (forces heel lift).', 'Front knee collapsing inward.'],
        vTaperImpact: 'Unilateral stability and glute/quad symmetry.'
      },
      {
        id: 'lying_leg_curl', name: 'Lying Leg Curl',
        sets: 3, repMin: 10, repMax: 15, repLabel: '10–15', restSec: 60,
        equipment: 'Lying Leg Curl Machine', primary: 'Hamstrings', secondary: 'Calves',
        focusGroup: 'abs', tempo: '3-0-1-1',
        breathing: 'Exhale on curl · Inhale on lowering',
        phases: [
          { title: 'Setup', cue: 'Lie prone with knees just off bench edge and press hips firmly into pad.' },
          { title: 'Lower / Eccentric', cue: 'Lower under strict 3-second control to full extension.' },
          { title: 'Peak / Pause', cue: 'Squeeze hamstrings for 1 second at top without hips lifting.' },
          { title: 'Drive / Concentric', cue: 'Curl heels smoothly toward glutes.' }
        ],
        mistakes: ['Hips lifting off pad to heave weight.', 'Dropping weight quickly.'],
        vTaperImpact: 'Develops hamstring sweep from the side profile.'
      },
      {
        id: 'hip_thrust', name: 'Hip Thrust',
        sets: 2, repMin: 10, repMax: 12, repLabel: '10–12', restSec: 90,
        equipment: 'Bench · Barbell/Machine', primary: 'Glutes', secondary: 'Hamstrings',
        focusGroup: 'abs', tempo: '2-0-1-1',
        breathing: 'Inhale on descent · Exhale forcefully at lockout',
        phases: [
          { title: 'Setup', cue: 'Upper back on bench below shoulder blades; shins vertical at top.' },
          { title: 'Lower / Eccentric', cue: 'Lower hips under control while keeping chin tucked and ribs down.' },
          { title: 'Peak / Pause', cue: 'Squeeze glutes hard for 1 second at full horizontal hip lockout.' },
          { title: 'Drive / Concentric', cue: 'Drive evenly through heels without hyperextending lower back.' }
        ],
        mistakes: ['Hyperextending lumbar spine at top.', 'Feet too close or too far forward.'],
        vTaperImpact: 'Athletic hip power and lower-body balance.'
      },
      {
        id: 'seated_calf_raises', name: 'Seated Calf Raises',
        sets: 3, repMin: 12, repMax: 20, repLabel: '12–20', restSec: 60,
        equipment: 'Seated Calf Machine', primary: 'Calves (Soleus)', secondary: 'Gastrocnemius',
        focusGroup: 'abs', tempo: '2-2-1-1',
        breathing: 'Inhale into stretch · Exhale on raise',
        phases: [
          { title: 'Setup', cue: 'Secure pad over lower thighs with balls of feet on platform.' },
          { title: 'Lower / Eccentric', cue: 'Lower heels deeply over 2 seconds.' },
          { title: 'Peak / Pause', cue: 'Pause 2 full seconds in bottom stretch, 1 second at peak.' },
          { title: 'Drive / Concentric', cue: 'Drive smoothly to peak contraction.' }
        ],
        mistakes: ['Bouncing out of bottom.', 'Rushing reps.'],
        vTaperImpact: 'Targets soleus for lower-leg thickness.'
      },
      {
        id: 'reverse_crunches', name: 'Reverse Crunches',
        sets: 3, repMin: 12, repMax: 15, repLabel: '12–15', restSec: 60,
        equipment: 'Bench / Mat', primary: 'Lower Abs', secondary: 'Core',
        focusGroup: 'abs', tempo: '2-0-1-1',
        breathing: 'Exhale as hips curl up · Inhale on lowering',
        phases: [
          { title: 'Setup', cue: 'Lie on bench/mat, anchor hands behind head, knees bent ~90°.' },
          { title: 'Lower / Eccentric', cue: 'Lower hips slowly without letting lower back arch off surface.' },
          { title: 'Peak / Pause', cue: 'Hold 1 second with pelvis curled toward ribs.' },
          { title: 'Drive / Concentric', cue: 'Curl hips and lower back off surface using abs—no leg swing.' }
        ],
        mistakes: ['Swinging legs with momentum.'],
        vTaperImpact: 'Tightens lower core for clean waist aesthetics.'
      },
      {
        id: 'plank', name: 'Plank',
        sets: 2, repMin: 45, repMax: 60, repLabel: '45–60 sec', restSec: 60, isTimed: true,
        equipment: 'Bodyweight · Mat', primary: 'Deep Core', secondary: 'Shoulders, Glutes',
        focusGroup: 'abs', tempo: 'ISO HOLD',
        breathing: 'Steady controlled nasal breathing while braced',
        phases: [
          { title: 'Setup', cue: 'Forearms directly under shoulders, body in a rigid straight line.' },
          { title: 'Lower / Eccentric', cue: 'Tuck pelvis slightly (posterior pelvic tilt) and squeeze glutes.' },
          { title: 'Peak / Pause', cue: 'Isometrically pull elbows toward toes to maximize abdominal tension.' },
          { title: 'Drive / Concentric', cue: 'Hold 45–60 seconds without letting hips sag or pike.' }
        ],
        mistakes: ['Hips sagging toward floor.', 'Holding breath instead of controlled breathing.'],
        vTaperImpact: 'Strengthens transverse abdominis to keep the waist tight and cinched.'
      }
    ]
  },
  {
    id: 'sun', dayIndex: 0, dayShort: 'SUN', dayName: 'Sunday',
    title: 'Rest & Recovery', focus: 'Active Recovery & Walking', duration: 'Optional 20–25m walk', isRest: true,
    exercises: []
  }
];

const EXERCISE_MAP = WORKOUT_SPLIT.reduce((acc, day) => {
  day.exercises.forEach((ex) => {
    acc[ex.id] = { ...ex, splitId: day.id, splitTitle: day.title, dayName: day.dayName };
  });
  return acc;
}, {});

// Asset mappings for sliced dark-blended PNGs in public/assets/
const SPLIT_MEDIA = {
  mon: { hero: '/assets/hero-push.png', heroW: 848, heroH: 462, icon: '/assets/icon-upper-chest.png', iconSize: 432 },
  tue: { hero: '/assets/hero-pull.png', heroW: 824, heroH: 472, icon: '/assets/icon-lats.png', iconSize: 373 },
  wed: { hero: '/assets/hero-legs.png', heroW: 848, heroH: 398, icon: '/assets/icon-quads.png', iconSize: 375 },
  thu: { hero: '/assets/hero-push.png', heroW: 848, heroH: 462, icon: '/assets/icon-side-delts.png', iconSize: 375 },
  fri: { hero: '/assets/hero-pull.png', heroW: 824, heroH: 472, icon: '/assets/icon-upper-back.png', iconSize: 400 },
  sat: { hero: '/assets/hero-legs.png', heroW: 848, heroH: 398, icon: '/assets/icon-hamstrings.png', iconSize: 373 },
  sun: { hero: '/assets/hero-rest.png', heroW: 824, heroH: 426, icon: '/assets/icon-recovery.png', iconSize: 462 }
};

const FOCUS_ICON_MEDIA = {
  vtaper_logo: { src: '/assets/icon-vtaper-logo.png', size: 372 },
  side_delts: { src: '/assets/icon-side-delts.png', size: 375 },
  lats: { src: '/assets/icon-lats.png', size: 373 },
  upper_chest: { src: '/assets/icon-upper-chest.png', size: 432 },
  abs: { src: '/assets/icon-abs.png', size: 325 },
  upper_back: { src: '/assets/icon-upper-back.png', size: 400 },
  quads: { src: '/assets/icon-quads.png', size: 375 },
  hamstrings: { src: '/assets/icon-hamstrings.png', size: 373 },
  recovery: { src: '/assets/icon-recovery.png', size: 462 }
};

const EXERCISE_MEDIA = {
  incline_db_press: { src: '/assets/ex-incline-db-press.png', size: 405 },
  machine_chest_press: { src: '/assets/ex-machine-chest-press.png', size: 417 },
  seated_db_shoulder_press: { src: '/assets/ex-shoulder-press.png', size: 427 },
  cable_lateral_raises: { src: '/assets/ex-cable-lateral-raise.png', size: 416 },
  rope_triceps_pushdown: { src: '/assets/ex-rope-triceps-pushdown.png', size: 426 },
  overhead_cable_triceps_ext: { src: '/assets/ex-overhead-triceps-ext.png', size: 426 },
  lat_pulldown: { src: '/assets/ex-lat-pulldown.png', size: 377 },
  single_arm_cable_lat_pulldown: { src: '/assets/ex-single-arm-pulldown.png', size: 395 },
  chest_supported_row: { src: '/assets/ex-chest-supported-row.png', size: 358 },
  reverse_pec_deck: { src: '/assets/ex-reverse-pec-deck.png', size: 437 },
  db_biceps_curls: { src: '/assets/ex-db-curl-hammer.png', size: 388 },
  hammer_curls: { src: '/assets/ex-db-curl-hammer.png', size: 388 },
  hack_squat: { src: '/assets/ex-hack-squat.png', size: 493 },
  romanian_deadlift: { src: '/assets/ex-romanian-deadlift.png', size: 356 },
  leg_extension: { src: '/assets/ex-leg-extension.png', size: 367 },
  seated_leg_curl: { src: '/assets/ex-leg-curl.png', size: 407 },
  standing_calf_raises: { src: '/assets/ex-calf-raise.png', size: 386 },
  cable_crunch: { src: '/assets/ex-cable-crunch.png', size: 368 },
  hanging_knee_raises: { src: '/assets/ex-hanging-knee-raise.png', size: 400 },
  incline_machine_chest_press: { src: '/assets/ex-machine-chest-press.png', size: 417 },
  machine_shoulder_press: { src: '/assets/ex-shoulder-press.png', size: 427 },
  db_lateral_raises: { src: '/assets/ex-db-lateral-raise.png', size: 410 },
  cable_lateral_raises_b: { src: '/assets/ex-cable-lateral-raise.png', size: 416 },
  pec_deck: { src: '/assets/ex-pec-deck.png', size: 417 },
  triceps_pushdown_b: { src: '/assets/ex-bar-triceps-pushdown.png', size: 428 },
  pullups: { src: '/assets/ex-pullups.png', size: 381 },
  seated_cable_row: { src: '/assets/ex-seated-cable-row.png', size: 430 },
  close_grip_lat_pulldown: { src: '/assets/ex-lat-pulldown.png', size: 377 },
  straight_arm_cable_pulldown: { src: '/assets/ex-straight-arm-pulldown.png', size: 378 },
  rear_delt_cable_fly: { src: '/assets/ex-reverse-pec-deck.png', size: 437 },
  ez_bar_cable_curls: { src: '/assets/ex-ez-bar-curl.png', size: 388 },
  leg_press_b: { src: '/assets/ex-hack-squat.png', size: 493 },
  bulgarian_split_squat: { src: '/assets/ex-bulgarian-split-squat.png', size: 392 },
  lying_leg_curl: { src: '/assets/ex-leg-curl.png', size: 407 },
  hip_thrust: { src: '/assets/ex-hip-thrust.png', size: 471 },
  seated_calf_raises: { src: '/assets/ex-calf-raise.png', size: 386 },
  reverse_crunches: { src: '/assets/ex-hanging-knee-raise.png', size: 400 },
  plank: { src: '/assets/icon-abs.png', size: 325 }
};

// Exact Indian & Kerala Food Database (Estimated values — IFCT / USDA reference)
const DEFAULT_FOOD_DB = [
  { id: 'white_rice', name: 'Cooked White Rice', serving: '1 cup (150g)', calories: 195, protein: 4.0, carbs: 42.0, fat: 0.4, category: 'Kerala & South Indian' },
  { id: 'matta_rice', name: 'Kerala Matta / Red Rice', serving: '1 cup (150g)', calories: 180, protein: 4.5, carbs: 38.0, fat: 1.0, category: 'Kerala & South Indian' },
  { id: 'idli', name: 'Idli', serving: '1 medium (40g)', calories: 58, protein: 2.0, carbs: 12.0, fat: 0.2, category: 'Kerala & South Indian' },
  { id: 'plain_dosa', name: 'Plain Dosa', serving: '1 medium (80g)', calories: 135, protein: 3.5, carbs: 23.0, fat: 3.0, category: 'Kerala & South Indian' },
  { id: 'chapati', name: 'Chapati / Whole Wheat Roti', serving: '1 medium (35g)', calories: 105, protein: 3.5, carbs: 20.0, fat: 1.0, category: 'Staples' },
  { id: 'appam', name: 'Appam', serving: '1 medium (55g)', calories: 120, protein: 2.0, carbs: 24.0, fat: 1.5, category: 'Kerala & South Indian' },
  { id: 'puttu', name: 'Puttu (Rice & Coconut)', serving: '1 piece (100g)', calories: 210, protein: 4.0, carbs: 38.0, fat: 4.5, category: 'Kerala & South Indian' },
  { id: 'kadala_curry', name: 'Kadala Curry', serving: '1 bowl (150g)', calories: 210, protein: 9.0, carbs: 26.0, fat: 7.0, category: 'Kerala & South Indian' },
  { id: 'whole_egg', name: 'Whole Egg (Boiled)', serving: '1 large (50g)', calories: 72, protein: 6.3, carbs: 0.4, fat: 5.0, category: 'Protein' },
  { id: 'egg_whites', name: 'Egg Whites (Boiled)', serving: '3 whites (100g)', calories: 52, protein: 11.0, carbs: 0.7, fat: 0.2, category: 'Protein' },
  { id: 'chicken_breast', name: 'Chicken Breast (Grilled)', serving: '100g cooked', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, category: 'Protein' },
  { id: 'kerala_chicken_curry', name: 'Kerala Chicken Curry', serving: '1 bowl (150g)', calories: 245, protein: 24.0, carbs: 6.0, fat: 14.0, category: 'Kerala & South Indian' },
  { id: 'fish_curry', name: 'Fish Curry (Sardine/Mackerel)', serving: '1 serving (120g)', calories: 190, protein: 21.0, carbs: 3.0, fat: 10.0, category: 'Kerala & South Indian' },
  { id: 'grilled_fish', name: 'Grilled Fish Fillet', serving: '100g cooked', calories: 145, protein: 23.0, carbs: 0.0, fat: 5.5, category: 'Protein' },
  { id: 'paneer', name: 'Paneer', serving: '100g', calories: 265, protein: 18.0, carbs: 3.5, fat: 20.0, category: 'Protein' },
  { id: 'toned_milk', name: 'Toned Milk', serving: '1 glass (250ml)', calories: 150, protein: 8.0, carbs: 12.0, fat: 7.5, category: 'Protein' },
  { id: 'curd', name: 'Curd / Dahi', serving: '1 bowl (150g)', calories: 95, protein: 5.0, carbs: 6.0, fat: 5.0, category: 'Staples' },
  { id: 'sambar', name: 'Sambar', serving: '1 bowl (150g)', calories: 110, protein: 4.5, carbs: 16.0, fat: 3.0, category: 'Kerala & South Indian' },
  { id: 'banana_robusta', name: 'Banana (Robusta/Medium)', serving: '1 medium (110g)', calories: 100, protein: 1.2, carbs: 25.0, fat: 0.3, category: 'Staples' },
  { id: 'nendran_banana', name: 'Nendran Banana', serving: '1 medium (140g)', calories: 160, protein: 1.6, carbs: 40.0, fat: 0.4, category: 'Kerala & South Indian' },
  { id: 'rolled_oats', name: 'Rolled Oats (Dry)', serving: '50g', calories: 190, protein: 6.5, carbs: 33.0, fat: 3.5, category: 'Staples' },
  { id: 'whey_protein', name: 'Whey Protein Isolate/Blend', serving: '1 scoop (30g)', calories: 120, protein: 24.0, carbs: 2.0, fat: 1.5, category: 'Protein' },
  { id: 'peanut_butter', name: 'Peanut Butter', serving: '1 tbsp (16g)', calories: 95, protein: 4.0, carbs: 3.0, fat: 8.0, category: 'Staples' }
];

// ============================================================================
// 2. CLEAN ZERO-FAKE-DATA STATE & UTILITIES
// ============================================================================

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getOffsetDateKey = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const getTimeGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'GOOD MORNING';
  if (h < 17) return 'GOOD AFTERNOON';
  return 'GOOD EVENING';
};

const calcE1RM = (weight, reps) => {
  if (!weight || !reps) return 0;
  return reps === 1 ? weight : Math.round(weight * (1 + reps / 30) * 10) / 10;
};

const formatTimer = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

const playRestTone = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
  } catch (e) {
    // AudioContext blocked before gesture
  }
};

const buildCleanState = () => ({
  profile: { ...DEFAULT_PROFILE },
  targets: { ...DEFAULT_TARGETS },
  customFoods: [],
  measurements: [],
  workoutHistory: [],
  nutritionLogs: {},
  recoveryLogs: {},
  photos: []
});

// ============================================================================
// 3. BESPOKE STUDIO ASSETS (TRANSPARENT ANATOMICAL ART & DARK-BLENDED HEROES)
// ============================================================================

const MuscleAnatomyImage = ({ type, size = 'sm', className = '', priority = 'normal', lazy = false }) => {
  const asset = FOCUS_ICON_MEDIA[type] || FOCUS_ICON_MEDIA.abs;
  const sizeCls = size === 'lg' ? 'w-20 h-20' : size === 'md' ? 'w-14 h-14' : 'w-11 h-11';
  const priorityAttr = priority === 'low' ? { fetchpriority: 'low' } : {};
  return (
    <img
      src={asset.src}
      alt=""
      width={asset.size}
      height={asset.size}
      loading={lazy ? 'lazy' : undefined}
      {...priorityAttr}
      decoding="async"
      className={`${sizeCls} object-contain pointer-events-none select-none ${className}`}
    />
  );
};

const WorkoutHeroVisual = ({ splitId, isLcp = false }) => {
  const media = SPLIT_MEDIA[splitId] || SPLIT_MEDIA.mon;
  const priorityAttr = { fetchpriority: isLcp ? 'high' : 'low' };
  return (
    <div className="absolute inset-y-0 right-0 w-[68%] pointer-events-none select-none overflow-hidden">
      <img
        src={media.hero}
        alt=""
        width={media.heroW}
        height={media.heroH}
        {...priorityAttr}
        decoding="async"
        className="w-full h-full object-cover object-right opacity-90 group-hover:scale-[1.03] transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E0E12] via-[#0E0E12]/40 to-transparent" />
    </div>
  );
};

const ExerciseVisualImage = ({ exerciseId, focusGroup, name, variant = 'thumb' }) => {
  const media = EXERCISE_MEDIA[exerciseId] || FOCUS_ICON_MEDIA[focusGroup] || FOCUS_ICON_MEDIA.abs;
  const isHero = variant === 'hero';
  const priorityAttr = isHero ? { fetchpriority: 'low' } : {};
  return (
    <img
      src={media.src}
      alt={isHero ? `${name} anatomical form diagram` : ''}
      width={media.size}
      height={media.size}
      loading={isHero ? undefined : 'lazy'}
      {...priorityAttr}
      decoding="async"
      className="w-full h-full object-contain pointer-events-none select-none"
    />
  );
};

const ProgressBar = ({ value, max, color = '#E02030', height = 'h-1' }) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={`w-full ${height} bg-[#1A1A20] rounded-full overflow-hidden`}>
      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
};

// ============================================================================
// 4. MAIN APPLICATION
// ============================================================================

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...buildCleanState(), ...JSON.parse(raw) };
    } catch (e) {
      // Fallback
    }
    return buildCleanState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota
    }
  }, [state]);

  // Brief non-blocking 0.85s obsidian splash
  const [splashVisible, setSplashVisible] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSplashFading(true), 600);
    const t2 = setTimeout(() => setSplashVisible(false), 850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Navigation & Views
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'workout' | 'nutrition' | 'progress' | 'coach'
  const [coachSubTab, setCoachSubTab] = useState('coach'); // 'coach' | 'profile'
  const [workoutSubTab, setWorkoutSubTab] = useState('split'); // 'split' | 'history' | 'library'
  const [progressSubTab, setProgressSubTab] = useState('overview'); // 'overview' | 'vtaper' | 'photos' | 'recovery'

  // Overlay Screens
  const [overlayView, setOverlayView] = useState(null); // null | 'workout_overview' | 'workout_active' | 'food_log' | 'setup_wizard'
  const [tutorialExId, setTutorialExId] = useState(null); // Dedicated top-level modal/sheet so active workout is NEVER lost
  const [focusDrawerGroup, setFocusDrawerGroup] = useState(null);

  const [selectedSplitId, setSelectedSplitId] = useState(() => {
    const dayIdx = new Date().getDay();
    return WORKOUT_SPLIT.find((s) => s.dayIndex === dayIdx)?.id || 'mon';
  });

  const [nutritionDate, setNutritionDate] = useState(getTodayKey());
  const [foodLogMeal, setFoodLogMeal] = useState('Breakfast');
  const [postWorkoutSummary, setPostWorkoutSummary] = useState(null);
  const [toast, setToast] = useState(null);

  // Active Workout State
  const [activeSession, setActiveSession] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Floating Rest Timer State
  const [restPreset, setRestPreset] = useState(90);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restRunning, setRestRunning] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    if (!activeSession) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeSession]);

  useEffect(() => {
    if (!restRunning) return;
    if (restRemaining <= 0) {
      setRestRunning(false);
      playRestTone();
      return;
    }
    const id = setInterval(() => setRestRemaining((r) => (r <= 1 ? 0 : r - 1)), 1000);
    return () => clearInterval(id);
  }, [restRunning, restRemaining]);

  // ==========================================================================
  // 5. DERIVED REAL METRICS
  // ==========================================================================

  const todayKey = getTodayKey();
  const todaySplit = useMemo(() => WORKOUT_SPLIT.find((s) => s.id === selectedSplitId) || WORKOUT_SPLIT[0], [selectedSplitId]);

  const weeklyCompletedSplitIds = useMemo(() => {
    const cutoff = getOffsetDateKey(-6);
    const ids = new Set();
    state.workoutHistory.forEach((w) => {
      if (w.date >= cutoff) ids.add(w.splitId);
    });
    return ids;
  }, [state.workoutHistory]);

  const todayWorkoutDone = useMemo(
    () => state.workoutHistory.some((w) => w.date === todayKey && w.splitId === todaySplit.id),
    [state.workoutHistory, todayKey, todaySplit.id]
  );

  const weeklySessionCount = weeklyCompletedSplitIds.size;
  const weeklyPct = Math.round((weeklySessionCount / 6) * 100);

  const getNutritionForDate = (dateStr) => {
    const log = state.nutritionLogs[dateStr] || {
      waterMl: 0,
      meals: { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] }
    };
    let calories = 0, protein = 0, carbs = 0, fat = 0;
    Object.values(log.meals).forEach((items) => {
      items.forEach((i) => {
        calories += i.calories || 0;
        protein += i.protein || 0;
        carbs += i.carbs || 0;
        fat += i.fat || 0;
      });
    });
    return {
      ...log,
      totals: {
        calories: Math.round(calories),
        protein: Math.round(protein * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10
      }
    };
  };

  const todayNutrition = useMemo(() => getNutritionForDate(todayKey), [state.nutritionLogs, todayKey]);
  const selectedNutrition = useMemo(() => getNutritionForDate(nutritionDate), [state.nutritionLogs, nutritionDate]);

  const carbTarget = useMemo(() => {
    const rem = state.targets.calories - state.targets.protein * 4 - state.targets.fat * 9;
    return Math.max(0, Math.round(rem / 4));
  }, [state.targets]);

  const todayRecovery = useMemo(
    () =>
      state.recoveryLogs[todayKey] || {
        sleepHours: 0, steps: 0, cardioMinutes: 0, fatigue: 0, soreness: 0, notes: ''
      },
    [state.recoveryLogs, todayKey]
  );

  const weeklyCardioCount = useMemo(() => {
    const cutoff = getOffsetDateKey(-6);
    return Object.entries(state.recoveryLogs).filter(([d, l]) => d >= cutoff && (l.cardioMinutes || 0) >= 15).length;
  }, [state.recoveryLogs]);

  const latestMeasurement = useMemo(() => {
    if (!state.measurements.length) return null;
    return [...state.measurements].sort((a, b) => a.date.localeCompare(b.date)).slice(-1)[0];
  }, [state.measurements]);

  const currentWeightDisplay = latestMeasurement?.weight || state.profile.weightKg;

  const getEffectiveSetCount = (baseSets) => {
    if (state.profile.trainingPhase === 'return_from_break') {
      return Math.max(2, baseSets - 1);
    }
    return baseSets;
  };

  const getExerciseStats = (exerciseId) => {
    const history = [];
    let bestWeight = 0;
    let bestE1RM = 0;
    [...state.workoutHistory]
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((session) => {
        const ex = session.exercises.find((e) => e.id === exerciseId);
        if (ex) {
          const done = ex.sets.filter((s) => s.completed);
          if (done.length > 0) {
            history.push({ date: session.date, sets: done });
            done.forEach((s) => {
              if (s.weight > bestWeight) bestWeight = s.weight;
              const e1 = calcE1RM(s.weight, s.reps);
              if (e1 > bestE1RM) bestE1RM = e1;
            });
          }
        }
      });
    return { lastSession: history[0] || null, history, bestWeight, bestE1RM };
  };

  const getOverloadHint = (exDef) => {
    const stats = getExerciseStats(exDef.id);
    if (!stats.lastSession || exDef.isTimed) return null;
    const sets = stats.lastSession.sets;
    if (sets.length > 0 && sets.every((s) => s.reps >= exDef.repMax)) {
      return `Hit top of rep range (${exDef.repMax}) last session — consider +2.5 kg`;
    }
    return null;
  };

  // ==========================================================================
  // 6. CORE ACTIONS
  // ==========================================================================

  const startLiveSession = (split) => {
    if (split.isRest) {
      setOverlayView(null);
      setActiveTab('progress');
      setProgressSubTab('recovery');
      return;
    }
    const initialized = split.exercises.map((ex) => {
      const stats = getExerciseStats(ex.id);
      const count = getEffectiveSetCount(ex.sets);
      const sets = Array.from({ length: count }, (_, idx) => {
        const prev = stats.lastSession?.sets[idx] || stats.lastSession?.sets[0] || null;
        return {
          weight: prev ? String(prev.weight) : '',
          reps: prev ? String(prev.reps) : '',
          rir: state.profile.trainingPhase === 'return_from_break' ? '3' : '2',
          prevWeight: prev ? prev.weight : null,
          prevReps: prev ? prev.reps : null,
          completed: false
        };
      });
      return {
        ...ex,
        sets,
        bestWeight: stats.bestWeight,
        bestE1RM: stats.bestE1RM,
        overloadHint: getOverloadHint(ex)
      };
    });
    setActiveSession({
      splitId: split.id,
      splitTitle: split.title,
      focus: split.focus,
      exercises: initialized
    });
    setElapsedSec(0);
    setOverlayView('workout_active');
  };

  const updateActiveSet = (exIdx, setIdx, field, val) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const exs = [...prev.exercises];
      const ex = { ...exs[exIdx], sets: [...exs[exIdx].sets] };
      ex.sets[setIdx] = { ...ex.sets[setIdx], [field]: val };
      exs[exIdx] = ex;
      return { ...prev, exercises: exs };
    });
  };

  const toggleActiveSet = (exIdx, setIdx) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const exs = [...prev.exercises];
      const ex = { ...exs[exIdx], sets: [...exs[exIdx].sets] };
      const next = !ex.sets[setIdx].completed;
      ex.sets[setIdx] = { ...ex.sets[setIdx], completed: next };
      exs[exIdx] = ex;
      if (next) {
        const dur = ex.restSec || 90;
        setRestPreset(dur);
        setRestRemaining(dur);
        setRestRunning(true);
      }
      return { ...prev, exercises: exs };
    });
  };

  const addSetToActiveExercise = (exIdx) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const exs = [...prev.exercises];
      const last = exs[exIdx].sets[exs[exIdx].sets.length - 1];
      const newSet = {
        weight: last?.weight || '',
        reps: last?.reps || '',
        rir: last?.rir || '2',
        prevWeight: null,
        prevReps: null,
        completed: false
      };
      exs[exIdx] = { ...exs[exIdx], sets: [...exs[exIdx].sets, newSet] };
      return { ...prev, exercises: exs };
    });
  };

  const removeSetFromActiveExercise = (exIdx, setIdx) => {
    setActiveSession((prev) => {
      if (!prev || prev.exercises[exIdx].sets.length <= 1) return prev;
      const exs = [...prev.exercises];
      exs[exIdx] = { ...exs[exIdx], sets: exs[exIdx].sets.filter((_, i) => i !== setIdx) };
      return { ...prev, exercises: exs };
    });
  };

  const finishAndSaveWorkout = () => {
    if (!activeSession) return;
    let completedSets = 0;
    let totalVolume = 0;
    let newPRs = 0;

    const cleaned = activeSession.exercises.map((ex) => {
      const sets = ex.sets.map((s) => {
        const w = parseFloat(s.weight) || 0;
        const r = parseInt(s.reps, 10) || 0;
        if (s.completed) {
          completedSets += 1;
          totalVolume += w * r;
          if (!ex.isTimed && w > 0 && ex.bestWeight > 0 && (w > ex.bestWeight || calcE1RM(w, r) > ex.bestE1RM)) {
            newPRs += 1;
          }
        }
        return { weight: w, reps: r, rir: s.rir, completed: s.completed };
      });
      return { id: ex.id, name: ex.name, focusGroup: ex.focusGroup, sets };
    });

    if (completedSets === 0) {
      showToast('Complete at least 1 set to save session');
      return;
    }

    const entry = {
      id: `wh_${Date.now()}`,
      date: todayKey,
      splitId: activeSession.splitId,
      splitTitle: activeSession.splitTitle,
      focus: activeSession.focus,
      durationSec: elapsedSec,
      exercises: cleaned
    };

    setState((prev) => ({ ...prev, workoutHistory: [entry, ...prev.workoutHistory] }));
    setPostWorkoutSummary({
      title: activeSession.splitTitle,
      durationSec: elapsedSec,
      completedSets,
      totalVolume: Math.round(totalVolume),
      newPRs
    });
    setActiveSession(null);
    setRestRunning(false);
    setOverlayView(null);
    setActiveTab('workout');
  };

  const adjustWater = (dateStr, deltaMl) => {
    setState((prev) => {
      const ex = prev.nutritionLogs[dateStr] || {
        waterMl: 0,
        meals: { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] }
      };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [dateStr]: { ...ex, waterMl: Math.max(0, (ex.waterMl || 0) + deltaMl) }
        }
      };
    });
  };

  const addFoodToMeal = (dateStr, mealName, food, qty) => {
    const item = {
      id: `nl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      foodId: food.id,
      name: food.name,
      serving: food.serving,
      qty,
      calories: Math.round(food.calories * qty),
      protein: Math.round(food.protein * qty * 10) / 10,
      carbs: Math.round(food.carbs * qty * 10) / 10,
      fat: Math.round(food.fat * qty * 10) / 10
    };
    setState((prev) => {
      const ex = prev.nutritionLogs[dateStr] || {
        waterMl: 0,
        meals: { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] }
      };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [dateStr]: { ...ex, meals: { ...ex.meals, [mealName]: [...(ex.meals[mealName] || []), item] } }
        }
      };
    });
    showToast(`Added ${food.name}`);
  };

  const deleteFoodFromMeal = (dateStr, mealName, id) => {
    setState((prev) => {
      const ex = prev.nutritionLogs[dateStr];
      if (!ex) return prev;
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [dateStr]: { ...ex, meals: { ...ex.meals, [mealName]: ex.meals[mealName].filter((i) => i.id !== id) } }
        }
      };
    });
  };

  const updateRecovery = (dateStr, patch) => {
    setState((prev) => {
      const ex = prev.recoveryLogs[dateStr] || {
        sleepHours: 0, steps: 0, cardioMinutes: 0, fatigue: 0, soreness: 0, notes: ''
      };
      return { ...prev, recoveryLogs: { ...prev.recoveryLogs, [dateStr]: { ...ex, ...patch } } };
    });
  };

  // ==========================================================================
  // 7. RENDER SHELL
  // ==========================================================================

  return (
    <div className="min-h-screen bg-[#020203] text-[#F5F5F7] antialiased selection:bg-[#E02030] selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; background: #020203; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .tabular-nums { font-variant-numeric: tabular-nums; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .vt-card {
          background: #0E0E12;
          border: 1px solid rgba(255, 255, 255, 0.07);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
        }
      `}</style>

      {/* Mobile App Frame (430px centered on desktop, full-bleed on mobile) */}
      <div className="max-w-[430px] mx-auto min-h-screen bg-[#060608] border-x border-white/[0.06] relative shadow-2xl flex flex-col overflow-x-hidden">
        {/* Non-blocking 0.85s Obsidian Splash */}
        {splashVisible && (
          <div
            className={`fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#060608] flex flex-col items-center justify-center transition-opacity duration-300 pointer-events-none ${
              splashFading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <img
              src={FOCUS_ICON_MEDIA.vtaper_logo.src}
              alt=""
              width={FOCUS_ICON_MEDIA.vtaper_logo.size}
              height={FOCUS_ICON_MEDIA.vtaper_logo.size}
              className="w-16 h-16 object-contain mb-3 drop-shadow-[0_0_24px_rgba(224,32,48,0.35)]"
            />
            <div className="text-2xl font-semibold tracking-[0.26em]">
              <span className="text-[#E02030]">V</span>
              <span className="text-[#F5F5F7]">-TAPER</span>
            </div>
            <p className="text-[9px] tracking-[0.34em] text-[#55555E] mt-2 uppercase">TRANSFORMATION PLAN</p>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[88%] max-w-[380px] bg-[#15151A] border border-white/[0.12] text-[#F5F5F7] text-xs font-medium px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E02030] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* OVERLAY VIEWS */}
        {overlayView === 'workout_overview' && (
          <WorkoutOverviewHub
            split={todaySplit}
            trainingPhase={state.profile.trainingPhase}
            getEffectiveSetCount={getEffectiveSetCount}
            getExerciseStats={getExerciseStats}
            getOverloadHint={getOverloadHint}
            onBack={() => setOverlayView(null)}
            onStart={() => startLiveSession(todaySplit)}
            onOpenTutorial={(exId) => setTutorialExId(exId)}
            todayRecovery={todayRecovery}
            onLogRestWalk={(mins) => {
              updateRecovery(todayKey, { cardioMinutes: mins });
              showToast(`Logged ${mins} min incline walk`);
            }}
          />
        )}

        {overlayView === 'workout_active' && activeSession && (
          <ActiveWorkoutScreen
            session={activeSession}
            elapsedSec={elapsedSec}
            trainingPhase={state.profile.trainingPhase}
            onUpdateSet={updateActiveSet}
            onToggleSet={toggleActiveSet}
            onAddSet={addSetToActiveExercise}
            onRemoveSet={removeSetFromActiveExercise}
            onOpenTutorial={(exId) => setTutorialExId(exId)}
            onCancel={() => {
              setActiveSession(null);
              setRestRunning(false);
              setOverlayView(null);
            }}
            onFinish={finishAndSaveWorkout}
            restPreset={restPreset}
            setRestPreset={setRestPreset}
            restRemaining={restRemaining}
            setRestRemaining={setRestRemaining}
            restRunning={restRunning}
            setRestRunning={setRestRunning}
          />
        )}

        {overlayView === 'food_log' && (
          <FoodLoggingScreen
            mealName={foodLogMeal}
            foodDb={[...state.customFoods, ...DEFAULT_FOOD_DB]}
            onBack={() => setOverlayView(null)}
            onAddFood={(food, qty) => addFoodToMeal(nutritionDate, foodLogMeal, food, qty)}
            onCreateCustomFood={(f) => {
              setState((prev) => ({ ...prev, customFoods: [f, ...prev.customFoods] }));
              showToast(`Saved ${f.name}`);
            }}
          />
        )}

        {overlayView === 'setup_wizard' && (
          <SetupWizardScreen
            profile={state.profile}
            targets={state.targets}
            onClose={() => setOverlayView(null)}
            onSave={(p, t) => {
              setState((prev) => ({ ...prev, profile: p, targets: t }));
              setOverlayView(null);
              showToast('Profile & targets updated');
            }}
          />
        )}

        {/* MAIN 5-TAB CONTENT */}
        {!overlayView && (
          <main className="flex-1 pb-24 overflow-y-auto no-scrollbar">
            {activeTab === 'home' && (
              <HomeDashboard
                state={state}
                todaySplit={todaySplit}
                todayWorkoutDone={todayWorkoutDone}
                weeklySessionCount={weeklySessionCount}
                weeklyPct={weeklyPct}
                weeklyCompletedSplitIds={weeklyCompletedSplitIds}
                todayNutrition={todayNutrition}
                todayRecovery={todayRecovery}
                currentWeight={currentWeightDisplay}
                onOpenSettings={() => {
                  setActiveTab('coach');
                  setCoachSubTab('profile');
                }}
                onViewAllWorkouts={() => {
                  setActiveTab('workout');
                  setWorkoutSubTab('split');
                }}
                onOpenWorkoutHub={() => setOverlayView('workout_overview')}
                onStartSession={() => startLiveSession(todaySplit)}
                onOpenFocusGroup={(g) => setFocusDrawerGroup(g)}
                onOpenNutrition={() => setActiveTab('nutrition')}
                onQuickWater={() => {
                  adjustWater(todayKey, 250);
                  showToast('+250 ml hydration');
                }}
                onOpenProgress={() => {
                  setActiveTab('progress');
                  setProgressSubTab('recovery');
                }}
              />
            )}

            {activeTab === 'workout' && (
              <WorkoutTabScreen
                subTab={workoutSubTab}
                setSubTab={setWorkoutSubTab}
                trainingPhase={state.profile.trainingPhase}
                weeklyCompletedSplitIds={weeklyCompletedSplitIds}
                workoutHistory={state.workoutHistory}
                onOpenDay={(splitId) => {
                  setSelectedSplitId(splitId);
                  setOverlayView('workout_overview');
                }}
                onOpenTutorial={(exId) => setTutorialExId(exId)}
              />
            )}

            {activeTab === 'nutrition' && (
              <NutritionDashboard
                dateStr={nutritionDate}
                setDateStr={setNutritionDate}
                nutrition={selectedNutrition}
                targets={state.targets}
                carbTarget={carbTarget}
                onAdjustWater={(d) => adjustWater(nutritionDate, d)}
                onOpenFoodLog={(meal) => {
                  setFoodLogMeal(meal);
                  setOverlayView('food_log');
                }}
                onDeleteFood={(meal, id) => deleteFoodFromMeal(nutritionDate, meal, id)}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressTabScreen
                subTab={progressSubTab}
                setSubTab={setProgressSubTab}
                measurements={state.measurements}
                baselineWeight={state.profile.weightKg}
                workoutHistory={state.workoutHistory}
                photos={state.photos}
                todayRecovery={todayRecovery}
                targets={state.targets}
                weeklyCardioCount={weeklyCardioCount}
                onAddMeasurement={(entry) => {
                  setState((prev) => ({
                    ...prev,
                    measurements: [...prev.measurements.filter((m) => m.date !== entry.date), entry].sort((a, b) =>
                      a.date.localeCompare(b.date)
                    )
                  }));
                  showToast('Check-in recorded');
                }}
                onAddPhoto={(ph) => {
                  setState((prev) => ({ ...prev, photos: [ph, ...prev.photos] }));
                  showToast('Saved locally on device');
                }}
                onDeletePhoto={(id) => setState((prev) => ({ ...prev, photos: prev.photos.filter((p) => p.id !== id) }))}
                onUpdateRecovery={(patch) => updateRecovery(todayKey, patch)}
              />
            )}

            {activeTab === 'coach' && (
              <CoachAndProfileTab
                subTab={coachSubTab}
                setSubTab={setCoachSubTab}
                state={state}
                todaySplit={todaySplit}
                todayNutrition={todayNutrition}
                todayRecovery={todayRecovery}
                weeklySessionCount={weeklySessionCount}
                latestMeasurement={latestMeasurement}
                onUpdateProfile={(p) => {
                  setState((prev) => ({ ...prev, profile: p }));
                  showToast('Profile saved');
                }}
                onUpdateTargets={(t) => {
                  setState((prev) => ({ ...prev, targets: t }));
                  showToast('Targets saved');
                }}
                onLaunchWizard={() => setOverlayView('setup_wizard')}
                onResetAll={() => {
                  localStorage.removeItem(STORAGE_KEY);
                  setState(buildCleanState());
                  setActiveSession(null);
                  showToast('All data reset');
                }}
              />
            )}
          </main>
        )}

        {/* FROSTED OBSIDIAN 5-TAB BOTTOM NAVIGATION */}
        {!overlayView && (
          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-[#09090C]/90 backdrop-blur-xl border-t border-white/[0.07] px-2 pt-1.5 pb-4 z-30">
            <div className="grid grid-cols-5">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'workout', label: 'Workout', icon: Dumbbell },
                { id: 'nutrition', label: 'Nutrition', icon: Utensils },
                { id: 'progress', label: 'Progress', icon: TrendingUp },
                { id: 'coach', label: 'Coach', icon: Sparkles }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`relative flex flex-col items-center justify-center py-1.5 transition-colors ${
                      active ? 'text-[#F5F5F7]' : 'text-[#55555E] hover:text-[#8E8E93]'
                    }`}
                  >
                    {active && <span className="absolute -top-1.5 w-6 h-[2px] bg-[#E02030] rounded-full" />}
                    <Icon className={`w-[18px] h-[18px] mb-1 ${active ? 'text-[#E02030]' : ''}`} strokeWidth={active ? 2.2 : 1.7} />
                    <span className="text-[10px] font-medium tracking-wide">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* KEY FOCUS MUSCLE TUTORIAL DRAWER */}
        {focusDrawerGroup && (
          <div className="fixed inset-0 z-40 max-w-[430px] mx-auto bg-black/80 backdrop-blur-sm flex items-end">
            <div className="w-full max-h-[82vh] bg-[#0E0E12] border-t border-white/[0.1] rounded-t-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#060608] border border-white/[0.08] p-1 flex items-center justify-center shrink-0">
                    <MuscleAnatomyImage type={focusDrawerGroup} size="sm" priority="low" className="w-full h-full" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E02030]">KEY FOCUS</p>
                    <h3 className="text-base font-semibold capitalize mt-0.5">{focusDrawerGroup.replace('_', ' ')}</h3>
                  </div>
                </div>
                <button onClick={() => setFocusDrawerGroup(null)} className="w-8 h-8 rounded-full bg-[#15151A] flex items-center justify-center text-[#8E8E93]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto no-scrollbar space-y-2.5">
                {Object.values(EXERCISE_MAP)
                  .filter((ex) => ex.focusGroup === focusDrawerGroup)
                  .map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => {
                        setFocusDrawerGroup(null);
                        setTutorialExId(ex.id);
                      }}
                      className="w-full text-left bg-[#15151A] border border-white/[0.07] hover:border-[#E02030]/40 rounded-xl p-3 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-lg bg-[#08080B] border border-white/[0.06] p-1 shrink-0 overflow-hidden">
                          <ExerciseVisualImage exerciseId={ex.id} focusGroup={ex.focusGroup} name={ex.name} variant="thumb" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F5F5F7] truncate">{ex.name}</p>
                          <p className="text-xs text-[#8E8E93] font-mono tabular-nums mt-0.5">
                            {ex.splitTitle} · {ex.sets}×{ex.repLabel}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#E02030] flex items-center gap-0.5 shrink-0">
                        Tutorial <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* DEDICATED EXERCISE TUTORIAL & FORM GUIDE OVERLAY (NEVER LOSES ACTIVE WORKOUT) */}
        {tutorialExId && (
          <ExerciseTutorialSheet
            exercise={EXERCISE_MAP[tutorialExId]}
            trainingPhase={state.profile.trainingPhase}
            stats={getExerciseStats(tutorialExId)}
            onClose={() => setTutorialExId(null)}
          />
        )}

        {/* POST-WORKOUT SUMMARY MODAL */}
        {postWorkoutSummary && (
          <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-5">
            <div className="w-full vt-card rounded-2xl p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E02030] mb-1">SESSION COMPLETE</p>
              <h3 className="text-lg font-semibold text-[#F5F5F7] mb-5">{postWorkoutSummary.title}</h3>
              <div className="grid grid-cols-2 gap-3 mb-6 font-mono tabular-nums">
                <div className="bg-[#15151A] rounded-xl p-3.5">
                  <p className="text-[10px] text-[#8E8E93] uppercase font-sans">Duration</p>
                  <p className="text-base font-semibold mt-1">{formatTimer(postWorkoutSummary.durationSec)}</p>
                </div>
                <div className="bg-[#15151A] rounded-xl p-3.5">
                  <p className="text-[10px] text-[#8E8E93] uppercase font-sans">Sets Done</p>
                  <p className="text-base font-semibold mt-1">{postWorkoutSummary.completedSets}</p>
                </div>
                <div className="bg-[#15151A] rounded-xl p-3.5">
                  <p className="text-[10px] text-[#8E8E93] uppercase font-sans">Volume</p>
                  <p className="text-base font-semibold mt-1">{postWorkoutSummary.totalVolume.toLocaleString()} kg</p>
                </div>
                <div className="bg-[#15151A] rounded-xl p-3.5">
                  <p className="text-[10px] text-[#8E8E93] uppercase font-sans">New PRs</p>
                  <p className="text-base font-semibold text-[#E02030] mt-1">{postWorkoutSummary.newPRs}</p>
                </div>
              </div>
              <button
                onClick={() => setPostWorkoutSummary(null)}
                className="w-full py-3 rounded-xl bg-[#E02030] hover:bg-[#F02838] text-white text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// HOME DASHBOARD (FLAGSHIP EDITORIAL OBSIDIAN & CRIMSON)
// ============================================================================

function HomeDashboard({
  state,
  todaySplit,
  todayWorkoutDone,
  weeklySessionCount,
  weeklyPct,
  weeklyCompletedSplitIds,
  todayNutrition,
  todayRecovery,
  currentWeight,
  onOpenSettings,
  onViewAllWorkouts,
  onOpenWorkoutHub,
  onStartSession,
  onOpenFocusGroup,
  onOpenNutrition,
  onQuickWater,
  onOpenProgress
}) {
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (weeklyPct / 100) * circumference;

  const dayOfWeek = new Date().getDay() === 0 ? 7 : new Date().getDay();
  const remProt = Math.max(0, Math.round(state.targets.protein - todayNutrition.totals.protein));

  const actionText = useMemo(() => {
    if (!todayWorkoutDone && !todaySplit.isRest && todayNutrition.totals.calories === 0) {
      return `Scheduled: ${todaySplit.title} (${todaySplit.focus}) · Target ${state.targets.protein}g protein`;
    }
    if (!todayWorkoutDone && !todaySplit.isRest) {
      return `Next up: ${todaySplit.title} · ${remProt}g protein remaining today`;
    }
    if (remProt > 0) {
      return `Session logged · Finish ${remProt}g protein & aim for ${state.targets.sleepHours}h sleep`;
    }
    return `All daily targets on track · Prioritize recovery for tomorrow`;
  }, [todayWorkoutDone, todaySplit, todayNutrition.totals.calories, remProt, state.targets]);

  return (
    <div className="px-5 pt-6 pb-8 space-y-6 relative overflow-hidden">
      {/* Subtle Architectural Crimson V-Beam Refraction (Top-Right ONLY) */}
      <svg className="absolute -top-2 -right-2 w-48 h-48 pointer-events-none select-none" viewBox="0 0 200 200" fill="none">
        <defs>
          <linearGradient id="vBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E02030" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#E02030" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M90 0 L155 115 L200 35" stroke="url(#vBeam)" strokeWidth="1.5" />
        <path d="M125 0 L165 72 L200 10" stroke="url(#vBeam)" strokeWidth="1" opacity="0.6" />
      </svg>

      {/* 1. Header Bar */}
      <header className="flex items-start justify-between relative z-10">
        <div>
          <div className="text-lg font-semibold tracking-[0.22em] leading-none">
            <span className="text-[#E02030]">V</span>
            <span className="text-[#F5F5F7]">-TAPER</span>
          </div>
          <p className="text-[9px] tracking-[0.3em] text-[#7A7A85] font-medium mt-1.5">
            TRANSFORMATION PLAN
          </p>
        </div>
        <button
          onClick={onOpenSettings}
          aria-label="Profile & Settings"
          className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.07] hover:border-white/[0.18] flex items-center justify-center text-[#8E8E93] hover:text-white transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </header>

      {/* Greeting & Discipline Manifesto */}
      <div className="pl-3.5 border-l-2 border-[#E02030] relative z-10">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8E8E93]">
          {getTimeGreeting()} · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
        </p>
        <p className="text-[15px] font-medium text-[#F5F5F7] mt-1 leading-snug">
          Discipline today. A <span className="text-[#E02030] font-semibold">stronger</span> you tomorrow.
        </p>
      </div>

      {/* 2. Plan Snapshot Strip (4 Equal Micro-Tiles) */}
      <section className="grid grid-cols-4 gap-2">
        {[
          { top: '6 Days', sub: 'Per Week' },
          { top: '60–75m', sub: 'Session' },
          { top: 'V-Taper', sub: 'Goal' },
          { top: 'PPL × 2', sub: 'Split' }
        ].map((item) => (
          <div key={item.sub} className="vt-card rounded-xl py-2.5 px-1.5 text-center">
            <p className="text-xs font-semibold font-mono tabular-nums text-[#F5F5F7]">{item.top}</p>
            <p className="text-[9px] text-[#55555E] uppercase tracking-wider mt-0.5">{item.sub}</p>
          </div>
        ))}
      </section>

      {/* 3. Today's Workout Hero Card */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-[#F5F5F7]">Your Workout</h2>
          <button
            onClick={onViewAllWorkouts}
            className="text-xs font-medium text-[#E02030] hover:text-[#F02838] flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          onClick={onOpenWorkoutHub}
          role="button"
          tabIndex={0}
          className="cursor-pointer rounded-2xl p-5 bg-gradient-to-br from-[#141418] via-[#0E0E12] to-[#0A0A0D] border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] relative overflow-hidden group"
        >
          <WorkoutHeroVisual splitId={todaySplit.id} isLcp />

          <div className="relative z-10">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] ${
                todayWorkoutDone ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#E02030] text-white'
              }`}
            >
              {todayWorkoutDone ? 'COMPLETED' : 'TODAY'}
            </span>

            <h3 className="text-2xl font-semibold tracking-tight text-[#F5F5F7] mt-3">{todaySplit.title}</h3>
            <p className="text-xs text-[#8E8E93] mt-0.5">{todaySplit.focus}</p>
            <p className="text-[11px] font-mono tabular-nums text-[#55555E] mt-2">
              {todaySplit.isRest ? 'Active Recovery · Incline Walk' : `${todaySplit.exercises.length} Exercises · ${todaySplit.duration}`}
            </p>

            <div className="flex items-center gap-2.5 mt-5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStartSession();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#E02030] hover:bg-[#F02838] text-white text-xs font-semibold tracking-wide transition-colors"
              >
                {todaySplit.isRest ? 'Log Recovery' : 'Start Session'}
              </button>
              <span className="text-xs text-[#8E8E93] group-hover:text-white flex items-center gap-1 transition-colors">
                Tutorials <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Weekly Progress Card */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-[#F5F5F7]">Your Progress</h2>
          <span className="text-[11px] font-mono tabular-nums text-[#55555E]">Week 1 · Day {dayOfWeek}</span>
        </div>

        <div className="vt-card rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r={radius} stroke="#1B1B22" strokeWidth="4" fill="none" />
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  stroke="#E02030"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  fill="none"
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute text-xs font-mono font-semibold tabular-nums">{weeklyPct}%</span>
            </div>

            <div className="h-8 w-[1px] bg-[#E02030]/40" />

            <div>
              <p className="text-lg font-mono font-semibold tabular-nums leading-none">
                {weeklySessionCount} <span className="text-xs text-[#55555E] font-normal">/ 6</span>
              </p>
              <p className="text-[11px] text-[#8E8E93] mt-1">Workouts</p>
            </div>
          </div>

          <div className="flex items-end gap-1.5 h-9 pr-1">
            {WORKOUT_SPLIT.filter((s) => !s.isRest).map((s, idx) => {
              const done = weeklyCompletedSplitIds.has(s.id);
              const heights = ['h-3', 'h-4', 'h-5', 'h-6', 'h-7', 'h-9'];
              return (
                <div
                  key={s.id}
                  className={`w-2 rounded-sm transition-colors ${heights[idx]} ${done ? 'bg-[#E02030]' : 'bg-[#1E1E24]'}`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Key Focus Muscle Grid */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-[#F5F5F7]">Key Focus</h2>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'side_delts', label: 'Side Delts' },
            { id: 'lats', label: 'Lats' },
            { id: 'upper_chest', label: 'Upper Chest' },
            { id: 'abs', label: 'Abs' }
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => onOpenFocusGroup(m.id)}
              className="vt-card hover:border-[#E02030]/40 rounded-2xl py-2.5 px-1.5 flex flex-col items-center justify-center text-center transition-colors group"
            >
              <div className="w-14 h-14 rounded-xl bg-[#070709] border border-white/[0.05] p-1 flex items-center justify-center overflow-hidden">
                <MuscleAnatomyImage type={m.id} size="md" className="w-full h-full group-hover:scale-105 transition-transform duration-300" />
              </div>
              <span className="text-[10px] font-medium text-[#D1D1D6] mt-1.5 leading-tight">{m.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Daily Fuel & Readiness 2×2 Grid */}
      <section className="grid grid-cols-2 gap-3">
        <button onClick={onOpenNutrition} className="vt-card hover:border-white/[0.15] rounded-2xl p-3.5 text-left space-y-2.5 transition-colors">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">Calories</span>
            <Utensils className="w-3.5 h-3.5 text-[#55555E]" />
          </div>
          <p className="text-sm font-mono font-semibold tabular-nums">
            {todayNutrition.totals.calories.toLocaleString()} <span className="text-[11px] font-normal text-[#55555E]">/ {state.targets.calories.toLocaleString()}</span>
          </p>
          <ProgressBar value={todayNutrition.totals.calories} max={state.targets.calories} color="#E02030" />
        </button>

        <button onClick={onOpenNutrition} className="vt-card hover:border-white/[0.15] rounded-2xl p-3.5 text-left space-y-2.5 transition-colors">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">Protein</span>
            <span className="text-[10px] font-mono text-[#E02030]">{remProt}g left</span>
          </div>
          <p className="text-sm font-mono font-semibold tabular-nums">
            {todayNutrition.totals.protein} <span className="text-[11px] font-normal text-[#55555E]">/ {state.targets.protein}g</span>
          </p>
          <ProgressBar value={todayNutrition.totals.protein} max={state.targets.protein} color="#F5F5F7" />
        </button>

        <div className="vt-card rounded-2xl p-3.5 flex flex-col justify-between space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">Hydration</span>
            <Droplets className="w-3.5 h-3.5 text-[#55555E]" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-mono font-semibold tabular-nums">
              {(todayNutrition.waterMl / 1000).toFixed(1)}<span className="text-[11px] font-normal text-[#55555E]">/{(state.targets.waterMl / 1000).toFixed(1)}L</span>
            </p>
            <button
              onClick={onQuickWater}
              className="px-2 py-1 rounded-lg bg-[#15151A] border border-white/[0.08] hover:border-[#E02030] text-[10px] font-mono font-medium transition-colors"
            >
              +250ml
            </button>
          </div>
        </div>

        <button onClick={onOpenProgress} className="vt-card hover:border-white/[0.15] rounded-2xl p-3.5 text-left flex flex-col justify-between space-y-2 transition-colors">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">Steps & Weight</span>
            <Footprints className="w-3.5 h-3.5 text-[#55555E]" />
          </div>
          <p className="text-sm font-mono font-semibold tabular-nums">
            {(todayRecovery.steps || 0).toLocaleString()} <span className="text-[#55555E] font-normal">· {currentWeight} kg</span>
          </p>
        </button>
      </section>

      {/* 7. Single Personalized Action Bar */}
      <button
        onClick={onOpenWorkoutHub}
        className="w-full rounded-xl px-4 py-3 bg-[#0E0E12] border border-[#E02030]/35 hover:border-[#E02030]/60 flex items-center justify-between gap-3 text-left transition-colors"
      >
        <span className="text-xs text-[#D1D1D6] leading-snug">{actionText}</span>
        <ChevronRight className="w-4 h-4 text-[#E02030] shrink-0" />
      </button>
    </div>
  );
}

// ============================================================================
// EXERCISE TUTORIAL & FORM GUIDE (4-PHASE INTERACTIVE BIOMECHANICS)
// ============================================================================

function ExerciseTutorialSheet({ exercise, trainingPhase, stats, onClose }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  if (!exercise) return null;

  const activePhase = exercise.phases[phaseIdx] || exercise.phases[0];
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`proper form ${exercise.name} tutorial`)}`;
  const effSets = trainingPhase === 'return_from_break' ? Math.max(2, exercise.sets - 1) : exercise.sets;

  return (
    <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#060608] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between bg-[#060608]/95 backdrop-blur-xl">
        <button onClick={onClose} className="flex items-center gap-1 text-xs text-[#8E8E93] hover:text-white">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E02030]">FORM GUIDE</span>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6 pb-10">
        {/* Title & Badges */}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">{exercise.name}</h1>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#E02030]/15 border border-[#E02030]/35 text-[11px] font-medium text-[#E02030]">
              {exercise.primary}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#15151A] border border-white/[0.08] text-[11px] text-[#8E8E93]">
              {exercise.secondary}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#15151A] border border-white/[0.08] text-[11px] text-[#8E8E93]">
              {exercise.equipment}
            </span>
          </div>
        </div>

        {/* Interactive 4-Phase Biomechanical Studio Card */}
        <div className="vt-card rounded-2xl p-4 space-y-4">
          <div className="relative w-full h-56 rounded-xl bg-[#070709] border border-white/[0.06] overflow-hidden flex items-center justify-center p-3">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(224,32,48,0.12),transparent_70%)] pointer-events-none" />
            <ExerciseVisualImage exerciseId={exercise.id} focusGroup={exercise.focusGroup} name={exercise.name} variant="hero" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-xl bg-[#060608] border border-white/[0.07]">
                <MuscleAnatomyImage type={exercise.focusGroup} size="sm" priority="low" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#8E8E93]">Tempo Cadence</p>
                <p className="text-sm font-mono font-semibold text-[#F5F5F7] mt-0.5">{exercise.tempo}</p>
              </div>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-[10px] uppercase font-sans text-[#8E8E93]">Prescribed</p>
              <p className="text-sm font-semibold text-[#E02030] mt-0.5">{effSets} × {exercise.repLabel}</p>
            </div>
          </div>

          {/* 4-Step Phase Selector */}
          <div className="grid grid-cols-4 gap-1.5">
            {['01 Setup', '02 Lower', '03 Peak', '04 Drive'].map((label, idx) => (
              <button
                key={label}
                onClick={() => setPhaseIdx(idx)}
                className={`py-2 rounded-lg text-[10px] font-mono font-medium transition-colors border ${
                  phaseIdx === idx
                    ? 'bg-[#E02030] border-[#E02030] text-white'
                    : 'bg-[#15151A] border-white/[0.06] text-[#8E8E93] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Active Phase Cue */}
          <div className="bg-[#060608] border border-white/[0.06] rounded-xl p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E02030] mb-1">
              0{phaseIdx + 1} · {activePhase.title}
            </p>
            <p className="text-xs text-[#F5F5F7] leading-relaxed">{activePhase.cue}</p>
          </div>

          {/* Breathing */}
          <div className="flex items-center gap-2 text-[11px] text-[#8E8E93]">
            <Wind className="w-3.5 h-3.5 text-[#E02030] shrink-0" />
            <span>{exercise.breathing}</span>
          </div>
        </div>

        {/* YouTube Video Demo Button */}
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 px-4 rounded-xl bg-[#15151A] border border-white/[0.09] hover:border-[#E02030]/50 text-xs font-semibold text-[#F5F5F7] flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-2">
            <Play className="w-3.5 h-3.5 text-[#E02030]" />
            Watch Video Form Demo on YouTube
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-[#8E8E93]" />
        </a>

        {/* Execution Playbook */}
        <div className="vt-card rounded-2xl p-4 space-y-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">EXECUTION PLAYBOOK</p>
          <ol className="space-y-2.5">
            {exercise.phases.map((p, i) => (
              <li key={i} className="text-xs text-[#D1D1D6] leading-relaxed flex gap-2.5">
                <span className="font-mono font-semibold text-[#E02030]">0{i + 1}</span>
                <span><strong className="text-[#F5F5F7]">{p.title}:</strong> {p.cue}</span>
              </li>
            ))}
          </ol>

          <div className="border-t border-white/[0.06] pt-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E02030] mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> COMMON MISTAKES
            </p>
            <ul className="space-y-1.5">
              {exercise.mistakes.map((m, i) => (
                <li key={i} className="text-xs text-[#8E8E93] flex gap-2">
                  <span className="text-[#E02030]">×</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/[0.06] pt-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93] mb-1">V-TAPER IMPACT</p>
            <p className="text-xs text-[#D1D1D6] leading-relaxed">{exercise.vTaperImpact}</p>
          </div>
        </div>

        {/* Recorded Performance */}
        <div className="vt-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">YOUR RECORDED PERFORMANCE</p>
            {stats.bestWeight > 0 && (
              <span className="text-xs font-mono font-semibold text-[#E02030]">PR {stats.bestWeight} kg</span>
            )}
          </div>
          {stats.history.length === 0 ? (
            <p className="text-xs text-[#55555E]">Complete a session to unlock overload tracking.</p>
          ) : (
            <div className="space-y-2 mt-2">
              {stats.history.slice(0, 3).map((h, i) => (
                <div key={i} className="bg-[#15151A] rounded-xl p-2.5">
                  <p className="text-[10px] text-[#8E8E93] mb-1">{formatDisplayDate(h.date)}</p>
                  <div className="flex flex-wrap gap-1.5 font-mono tabular-nums">
                    {h.sets.map((s, si) => (
                      <span key={si} className="px-2 py-0.5 rounded bg-[#0E0E12] text-[11px]">{s.weight}kg × {s.reps}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// WORKOUT TAB (SPLIT | HISTORY | LIBRARY) & OVERVIEW HUB
// ============================================================================

function WorkoutTabScreen({
  subTab,
  setSubTab,
  trainingPhase,
  weeklyCompletedSplitIds,
  workoutHistory,
  onOpenDay,
  onOpenTutorial
}) {
  const [libQuery, setLibQuery] = useState('');
  const allExercises = useMemo(() => Object.values(EXERCISE_MAP), []);
  const filteredLib = useMemo(
    () => allExercises.filter((e) => e.name.toLowerCase().includes(libQuery.toLowerCase()) || e.primary.toLowerCase().includes(libQuery.toLowerCase())),
    [allExercises, libQuery]
  );

  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Workout</h1>
        <p className="text-xs text-[#8E8E93] mt-0.5">
          {trainingPhase === 'return_from_break' ? 'Return from Break · Reduced Volume · ~3 RIR' : 'Standard Phase · PPL × 2 · 1–2 RIR'}
        </p>
      </div>

      {/* Segmented Toggle */}
      <div className="grid grid-cols-3 bg-[#0E0E12] border border-white/[0.07] rounded-xl p-1">
        {[
          { id: 'split', label: 'Split' },
          { id: 'history', label: 'History' },
          { id: 'library', label: 'Library' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
              subTab === t.id ? 'bg-[#15151A] text-[#F5F5F7]' : 'text-[#8E8E93]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'split' && (
        <div className="space-y-2.5">
          {WORKOUT_SPLIT.map((day) => {
            const done = weeklyCompletedSplitIds.has(day.id);
            const media = SPLIT_MEDIA[day.id] || SPLIT_MEDIA.mon;
            return (
              <button
                key={day.id}
                onClick={() => onOpenDay(day.id)}
                className="w-full text-left vt-card hover:border-white/[0.16] rounded-2xl p-3.5 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center p-1 border shrink-0 overflow-hidden ${
                      done ? 'bg-[#E02030]/10 border-[#E02030]/45' : 'bg-[#070709] border-white/[0.07]'
                    }`}
                  >
                    <img
                      src={media.icon}
                      alt=""
                      width={media.iconSize}
                      height={media.iconSize}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain pointer-events-none select-none"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold tracking-wider ${
                          done ? 'bg-[#E02030]/20 text-[#E02030]' : 'bg-[#15151A] text-[#8E8E93]'
                        }`}
                      >
                        {day.dayShort}
                      </span>
                      <span className="text-sm font-semibold truncate">{day.title}</span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#E02030] shrink-0" />}
                    </div>
                    <p className="text-xs text-[#8E8E93] mt-0.5 truncate">
                      {day.focus} · {day.isRest ? 'Active Recovery' : `${day.exercises.length} exercises`}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#55555E] shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {subTab === 'history' && (
        workoutHistory.length === 0 ? (
          <div className="vt-card rounded-2xl p-8 text-center space-y-2">
            <Dumbbell className="w-6 h-6 text-[#55555E] mx-auto" />
            <p className="text-sm font-medium">No sessions recorded yet</p>
            <p className="text-xs text-[#8E8E93]">Finish a workout from the Split tab to log your real performance history.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {workoutHistory.map((s) => (
              <div key={s.id} className="vt-card rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#8E8E93]">{formatDisplayDate(s.date)}</p>
                    <p className="text-sm font-semibold mt-0.5">{s.splitTitle} · {s.focus}</p>
                  </div>
                  <span className="text-xs font-mono text-[#E02030]">{Math.round(s.durationSec / 60)}m</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {s.exercises.filter((e) => e.sets.some((x) => x.completed)).map((e) => (
                    <span key={e.id} className="px-2 py-0.5 rounded bg-[#15151A] text-[10px] text-[#8E8E93]">
                      {e.name} ({e.sets.filter((x) => x.completed).length})
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {subTab === 'library' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#55555E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search all 34 exercise tutorials..."
              value={libQuery}
              onChange={(e) => setLibQuery(e.target.value)}
              className="w-full bg-[#0E0E12] border border-white/[0.08] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-[#55555E] focus:outline-none focus:border-[#E02030]"
            />
          </div>
          <div className="space-y-2">
            {filteredLib.map((ex) => (
              <button
                key={ex.id}
                onClick={() => onOpenTutorial(ex.id)}
                className="w-full text-left vt-card hover:border-[#E02030]/40 rounded-xl p-3 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#070709] border border-white/[0.06] p-1 shrink-0 overflow-hidden">
                    <ExerciseVisualImage exerciseId={ex.id} focusGroup={ex.focusGroup} name={ex.name} variant="thumb" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5F5F7] truncate">{ex.name}</p>
                    <p className="text-[11px] text-[#8E8E93] mt-0.5 truncate">{ex.primary} · {ex.splitTitle}</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#E02030] shrink-0">Tutorial →</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WorkoutOverviewHub({
  split,
  trainingPhase,
  getEffectiveSetCount,
  getExerciseStats,
  getOverloadHint,
  onBack,
  onStart,
  onOpenTutorial,
  todayRecovery,
  onLogRestWalk
}) {
  const [walkMins, setWalkMins] = useState(25);
  const totalSets = split.exercises.reduce((a, e) => a + getEffectiveSetCount(e.sets), 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <div className="sticky top-0 z-20 bg-[#060608]/95 backdrop-blur-xl border-b border-white/[0.07] px-5 py-4 flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-[#8E8E93] hover:text-white">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E8E93]">{split.dayName}</span>
        <div className="w-10" />
      </div>

      <div className="p-5 flex-1 space-y-5 pb-28">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#141418] via-[#0E0E12] to-[#0A0A0D] border border-white/[0.09] relative overflow-hidden group">
          <WorkoutHeroVisual splitId={split.id} />
          <div className="relative z-10">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E02030]">{split.focus}</span>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">{split.title}</h1>
            <p className="text-xs text-[#8E8E93] font-mono tabular-nums mt-1">
              {split.isRest ? 'Recovery & Mobility' : `${split.exercises.length} Exercises · ${totalSets} Working Sets · ${split.duration}`}
            </p>
          </div>
        </div>

        {split.isRest ? (
          <div className="vt-card rounded-2xl p-5 space-y-4">
            <p className="text-sm font-semibold">Sunday Recovery Checklist</p>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              Prioritize 7–9 hours of sleep, 8,000–10,000 steps, and an optional 20–25 min incline walk.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="number"
                value={walkMins}
                onChange={(e) => setWalkMins(Number(e.target.value))}
                className="w-20 bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono"
              />
              <span className="text-xs text-[#8E8E93]">min walk</span>
              <button onClick={() => onLogRestWalk(walkMins)} className="ml-auto px-4 py-2 rounded-xl bg-[#E02030] text-xs font-semibold">
                Log Walk
              </button>
            </div>
            {todayRecovery.cardioMinutes > 0 && (
              <p className="text-xs text-emerald-400">Logged today: {todayRecovery.cardioMinutes} min</p>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {split.exercises.map((ex, idx) => {
              const effSets = getEffectiveSetCount(ex.sets);
              const stats = getExerciseStats(ex.id);
              const hint = getOverloadHint(ex);
              return (
                <button
                  key={ex.id}
                  onClick={() => onOpenTutorial(ex.id)}
                  className="w-full text-left vt-card hover:border-[#E02030]/45 rounded-2xl p-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-[#070709] border border-white/[0.06] p-1 shrink-0 overflow-hidden">
                        <ExerciseVisualImage exerciseId={ex.id} focusGroup={ex.focusGroup} name={ex.name} variant="thumb" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F5F5F7] truncate">
                          <span className="font-mono text-[#55555E] mr-1.5">0{idx + 1}</span>
                          {ex.name}
                        </p>
                        <p className="text-xs text-[#8E8E93] font-mono tabular-nums mt-1">
                          {effSets} × {ex.repLabel} · {trainingPhase === 'return_from_break' ? '~3 RIR' : '1–2 RIR'}
                        </p>
                        <p className="text-[11px] text-[#55555E] mt-1 truncate">
                          {ex.equipment} · {stats.bestWeight > 0 ? `Best: ${stats.bestWeight} kg` : 'No logs yet'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[#E02030] flex items-center gap-0.5">
                      Tutorial <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  {hint && (
                    <p className="mt-2.5 text-[11px] text-[#E02030] bg-[#E02030]/10 border border-[#E02030]/25 rounded-lg px-2.5 py-1.5">
                      {hint}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!split.isRest && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-[#060608]/95 backdrop-blur-xl border-t border-white/[0.07] p-4">
          <button
            onClick={onStart}
            className="w-full py-3.5 rounded-xl bg-[#E02030] hover:bg-[#F02838] text-white text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Start Live Session
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ACTIVE WORKOUT TRACKING SCREEN (LINEAR-STYLE SET LOGGING + FLOATING TIMER)
// ============================================================================

function ActiveWorkoutScreen({
  session,
  elapsedSec,
  trainingPhase,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onOpenTutorial,
  onCancel,
  onFinish,
  restPreset,
  setRestPreset,
  restRemaining,
  setRestRemaining,
  restRunning,
  setRestRunning
}) {
  const [confirmExit, setConfirmExit] = useState(false);
  const totalSets = session.exercises.reduce((a, e) => a + e.sets.length, 0);
  const doneSets = session.exercises.reduce((a, e) => a + e.sets.filter((s) => s.completed).length, 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <div className="sticky top-0 z-20 bg-[#060608]/95 backdrop-blur-xl border-b border-white/[0.07] px-4 py-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <button onClick={() => setConfirmExit(true)} className="text-xs text-[#8E8E93] hover:text-white">Exit</button>
          <div className="text-center">
            <p className="text-xs font-semibold">{session.splitTitle}</p>
            <p className="text-[11px] font-mono text-[#E02030] tabular-nums">
              {formatTimer(elapsedSec)} · {doneSets}/{totalSets}
            </p>
          </div>
          <button onClick={onFinish} className="px-3.5 py-1.5 rounded-lg bg-[#E02030] text-white text-xs font-semibold">
            Finish
          </button>
        </div>
        <ProgressBar value={doneSets} max={totalSets} />
      </div>

      <div className="p-4 space-y-4 flex-1 pb-40">
        {session.exercises.map((ex, exIdx) => (
          <div key={ex.id} className="vt-card rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <button onClick={() => onOpenTutorial(ex.id)} className="text-left group flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#070709] border border-white/[0.06] p-0.5 shrink-0 overflow-hidden">
                  <ExerciseVisualImage exerciseId={ex.id} focusGroup={ex.focusGroup} name={ex.name} variant="thumb" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F5F7] group-hover:text-[#E02030] transition-colors truncate">
                    {ex.name}
                  </h3>
                  <p className="text-[11px] text-[#8E8E93] font-mono tabular-nums mt-0.5">
                    Target: {ex.repLabel} · {trainingPhase === 'return_from_break' ? '~3 RIR' : '1–2 RIR'}
                  </p>
                </div>
              </button>
              <button
                onClick={() => onOpenTutorial(ex.id)}
                className="px-2.5 py-1 rounded-lg bg-[#15151A] border border-white/[0.08] hover:border-[#E02030]/50 text-[10px] font-medium text-[#E02030] flex items-center gap-1 shrink-0"
              >
                <BookOpen className="w-3 h-3" /> Guide
              </button>
            </div>

            {ex.overloadHint && (
              <p className="text-[11px] text-[#E02030] bg-[#E02030]/10 border border-[#E02030]/25 rounded-lg px-2.5 py-1.5">
                {ex.overloadHint}
              </p>
            )}

            <div className="grid grid-cols-12 gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#55555E] px-1">
              <div className="col-span-1">Set</div>
              <div className="col-span-3">Prev</div>
              <div className="col-span-3">{ex.isTimed ? 'Load' : 'KG'}</div>
              <div className="col-span-2">{ex.isTimed ? 'Sec' : 'Reps'}</div>
              <div className="col-span-1">RIR</div>
              <div className="col-span-2 text-right">Done</div>
            </div>

            <div className="space-y-1.5">
              {ex.sets.map((s, setIdx) => (
                <div
                  key={setIdx}
                  className={`grid grid-cols-12 gap-1.5 items-center p-1.5 rounded-xl border transition-colors ${
                    s.completed ? 'bg-[#E02030]/10 border-[#E02030]/35' : 'bg-[#15151A] border-white/[0.05]'
                  }`}
                >
                  <div className="col-span-1 text-[11px] font-mono text-[#8E8E93] pl-1">{setIdx + 1}</div>
                  <div className="col-span-3 text-[10px] font-mono text-[#55555E] tabular-nums">
                    {s.prevWeight !== null ? `${s.prevWeight}×${s.prevReps}` : '—'}
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="0"
                      value={s.weight}
                      onChange={(e) => onUpdateSet(exIdx, setIdx, 'weight', e.target.value)}
                      className="w-full bg-[#060608] border border-white/[0.08] rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums focus:outline-none focus:border-[#E02030]"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder={String(ex.repMin)}
                      value={s.reps}
                      onChange={(e) => onUpdateSet(exIdx, setIdx, 'reps', e.target.value)}
                      className="w-full bg-[#060608] border border-white/[0.08] rounded-lg px-1.5 py-1.5 text-xs font-mono tabular-nums focus:outline-none focus:border-[#E02030]"
                    />
                  </div>
                  <div className="col-span-1">
                    <select
                      value={s.rir}
                      onChange={(e) => onUpdateSet(exIdx, setIdx, 'rir', e.target.value)}
                      className="w-full bg-[#060608] border border-white/[0.08] rounded-lg py-1.5 text-[10px] font-mono text-center focus:outline-none"
                    >
                      {['0', '1', '2', '3', '4'].map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 flex justify-end gap-1">
                    <button
                      onClick={() => onToggleSet(exIdx, setIdx)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                        s.completed ? 'bg-[#E02030] text-white' : 'bg-[#060608] border border-white/[0.1] text-[#55555E]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-1">
              <button onClick={() => onAddSet(exIdx)} className="text-[11px] text-[#8E8E93] hover:text-white flex items-center gap-1">
                <Plus className="w-3 h-3 text-[#E02030]" /> Add Set
              </button>
              {ex.sets.length > 1 && (
                <button onClick={() => onRemoveSet(exIdx, ex.sets.length - 1)} className="text-[11px] text-[#55555E] hover:text-[#E02030]">
                  Remove Last
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Rest Timer Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-[#0E0E12]/95 backdrop-blur-xl border-t border-white/[0.09] px-4 py-3 z-30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#E02030]" />
            <span className="text-sm font-mono font-semibold tabular-nums">
              {formatTimer(restRemaining > 0 ? restRemaining : restPreset)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setRestRemaining((r) => Math.max(0, (r || restPreset) - 15))} className="px-2 py-1 rounded-lg bg-[#15151A] text-[10px] font-mono text-[#8E8E93]">-15s</button>
            <button onClick={() => setRestRemaining((r) => (r || restPreset) + 15)} className="px-2 py-1 rounded-lg bg-[#15151A] text-[10px] font-mono text-[#8E8E93]">+15s</button>
            <button
              onClick={() => {
                if (restRunning) setRestRunning(false);
                else {
                  if (restRemaining === 0) setRestRemaining(restPreset);
                  setRestRunning(true);
                }
              }}
              className="p-1.5 rounded-lg bg-[#E02030] text-white"
            >
              {restRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button onClick={() => { setRestRunning(false); setRestRemaining(0); }} className="px-2 py-1 rounded-lg bg-[#15151A] text-[10px] text-[#8E8E93]">
              Skip
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[60, 90, 120, 150].map((sec) => (
            <button
              key={sec}
              onClick={() => { setRestPreset(sec); setRestRemaining(sec); setRestRunning(true); }}
              className={`py-1 rounded-lg text-[10px] font-mono border ${
                restPreset === sec ? 'bg-[#E02030]/15 border-[#E02030] text-white' : 'bg-[#15151A] border-white/[0.06] text-[#8E8E93]'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>

      {confirmExit && (
        <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-black/80 flex items-center justify-center p-5">
          <div className="w-full vt-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-1.5">Discard active workout?</h3>
            <p className="text-xs text-[#8E8E93] mb-5">Your logged sets from this session will not be saved.</p>
            <div className="flex gap-2.5">
              <button onClick={() => setConfirmExit(false)} className="flex-1 py-2.5 rounded-xl bg-[#15151A] text-xs font-medium">Resume</button>
              <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl bg-[#E02030] text-xs font-semibold">Discard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// NUTRITION SYSTEM (INDIAN & KERALA DATABASE)
// ============================================================================

function NutritionDashboard({ dateStr, setDateStr, nutrition, targets, carbTarget, onAdjustWater, onOpenFoodLog, onDeleteFood }) {
  const remKcal = Math.max(0, targets.calories - nutrition.totals.calories);
  const remProt = Math.max(0, Math.round(targets.protein - nutrition.totals.protein));

  const shiftDate = (delta) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + delta);
    setDateStr(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`);
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Nutrition</h1>
          <p className="text-[11px] text-[#8E8E93] mt-0.5">Body Recomposition</p>
        </div>
        <div className="flex items-center gap-1 vt-card rounded-xl p-1">
          <button onClick={() => shiftDate(-1)} className="p-1 text-[#8E8E93] hover:text-white"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-xs font-mono px-2">{dateStr === getTodayKey() ? 'Today' : formatDisplayDate(dateStr)}</span>
          <button onClick={() => shiftDate(1)} className="p-1 text-[#8E8E93] hover:text-white"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Macro Summary Card */}
      <section className="vt-card rounded-2xl p-4 space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">CALORIES</p>
            <p className="text-2xl font-mono font-semibold tabular-nums mt-0.5">
              {nutrition.totals.calories.toLocaleString()}
              <span className="text-xs font-normal text-[#55555E]"> / {targets.calories.toLocaleString()}</span>
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <p className="text-xs font-semibold text-[#E02030]">{remKcal} left</p>
            <p className="text-[10px] text-[#8E8E93]">{remProt}g protein left</p>
          </div>
        </div>

        <ProgressBar value={nutrition.totals.calories} max={targets.calories} height="h-1.5" />

        <div className="grid grid-cols-3 gap-3 pt-1">
          {[
            { label: 'Protein', val: nutrition.totals.protein, max: targets.protein, color: '#F5F5F7' },
            { label: 'Carbs', val: nutrition.totals.carbs, max: carbTarget, color: '#8E8E93' },
            { label: 'Fat', val: nutrition.totals.fat, max: targets.fat, color: '#55555E' }
          ].map((m) => (
            <div key={m.label}>
              <div className="flex justify-between text-[11px] mb-1 font-mono tabular-nums">
                <span className="text-[#8E8E93] font-sans">{m.label}</span>
                <span>{m.val}/{m.max}g</span>
              </div>
              <ProgressBar value={m.val} max={m.max} color={m.color} />
            </div>
          ))}
        </div>

        <p className="text-[10px] text-[#55555E] pt-1 border-t border-white/[0.06]">
          Targets are adjustable starting estimates for body recomposition.
        </p>
      </section>

      {/* Hydration */}
      <section className="vt-card rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">HYDRATION</p>
          <p className="text-base font-mono font-semibold tabular-nums mt-0.5">
            {(nutrition.waterMl / 1000).toFixed(2)} <span className="text-xs font-normal text-[#55555E]">/ {(targets.waterMl / 1000).toFixed(1)} L</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => onAdjustWater(-250)} className="px-2.5 py-1.5 rounded-lg bg-[#15151A] text-xs font-mono text-[#8E8E93]">-250</button>
          <button onClick={() => onAdjustWater(250)} className="px-2.5 py-1.5 rounded-lg bg-[#15151A] border border-white/[0.08] text-xs font-mono">+250</button>
          <button onClick={() => onAdjustWater(500)} className="px-2.5 py-1.5 rounded-lg bg-[#E02030] text-xs font-mono font-semibold">+500</button>
        </div>
      </section>

      {/* Meals */}
      <div className="space-y-3">
        {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((meal) => {
          const items = nutrition.meals[meal] || [];
          const kcal = items.reduce((s, i) => s + i.calories, 0);
          return (
            <div key={meal} className="vt-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-semibold">{meal}</h3>
                  <p className="text-[11px] font-mono text-[#55555E]">{kcal} kcal</p>
                </div>
                <button
                  onClick={() => onOpenFoodLog(meal)}
                  className="px-3 py-1.5 rounded-lg bg-[#15151A] border border-white/[0.08] hover:border-[#E02030] text-xs font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#E02030]" /> Add Food
                </button>
              </div>
              {items.length === 0 ? (
                <p className="text-xs text-[#55555E]">No foods logged.</p>
              ) : (
                <div className="space-y-2 mt-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-t border-white/[0.06] first:border-t-0">
                      <div>
                        <p className="text-xs font-medium">{item.name} {item.qty !== 1 ? `× ${item.qty}` : ''}</p>
                        <p className="text-[11px] font-mono text-[#8E8E93] tabular-nums">
                          {item.calories} kcal · {item.protein}g P · {item.carbs}g C · {item.fat}g F
                        </p>
                      </div>
                      <button onClick={() => onDeleteFood(meal, item.id)} className="p-1.5 text-[#55555E] hover:text-[#E02030]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FoodLoggingScreen({ mealName, foodDb, onBack, onAddFood, onCreateCustomFood }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState(1);
  const [showCustom, setShowCustom] = useState(false);
  const [custom, setCustom] = useState({ name: '', serving: '1 serving', calories: '', protein: '', carbs: '', fat: '' });

  const filtered = useMemo(
    () => foodDb.filter((f) => (cat === 'All' || f.category === cat) && f.name.toLowerCase().includes(query.toLowerCase())),
    [foodDb, cat, query]
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <div className="sticky top-0 z-20 bg-[#060608]/95 backdrop-blur-xl border-b border-white/[0.07] px-5 py-4 flex items-center justify-between">
        <button onClick={onBack} className="text-xs text-[#8E8E93] hover:text-white flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.14em]">{mealName}</span>
        <button onClick={() => setShowCustom(true)} className="text-xs font-semibold text-[#E02030]">+ Custom</button>
      </div>

      <div className="p-4 space-y-3 flex-1 pb-24">
        <p className="text-[10px] text-[#55555E] px-1">Estimated values (IFCT / USDA reference)</p>
        <div className="relative">
          <Search className="w-4 h-4 text-[#55555E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search matta rice, idli, puttu, chicken, eggs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#0E0E12] border border-white/[0.08] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-[#55555E] focus:outline-none focus:border-[#E02030]"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['All', 'Kerala & South Indian', 'Protein', 'Staples', 'Custom'].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap border ${
                cat === c ? 'bg-[#E02030] border-[#E02030] text-white' : 'bg-[#0E0E12] border-white/[0.07] text-[#8E8E93]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.map((f) => (
            <button
              key={f.id}
              onClick={() => { setSelected(f); setQty(1); }}
              className="w-full text-left vt-card hover:border-white/[0.16] rounded-xl p-3.5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold">{f.name}</p>
                <p className="text-[11px] text-[#8E8E93] mt-0.5">{f.serving}</p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-xs font-semibold">{f.calories} kcal</p>
                <p className="text-[11px] text-[#E02030]">{f.protein}g P</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-black/80 flex items-end">
          <div className="w-full bg-[#0E0E12] border-t border-white/[0.1] rounded-t-2xl p-5 space-y-4">
            <div className="flex justify-between">
              <div>
                <h3 className="text-sm font-semibold">{selected.name}</h3>
                <p className="text-xs text-[#8E8E93]">{selected.serving}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-[#8E8E93]"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex gap-1.5">
              {[0.5, 1, 1.5, 2, 3].map((v) => (
                <button
                  key={v}
                  onClick={() => setQty(v)}
                  className={`flex-1 py-2 rounded-lg text-xs font-mono border ${
                    qty === v ? 'bg-[#E02030] border-[#E02030] text-white' : 'bg-[#15151A] border-white/[0.07] text-[#8E8E93]'
                  }`}
                >
                  {v}×
                </button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
              <div className="bg-[#15151A] rounded-xl p-2"><p className="text-[10px] font-sans text-[#8E8E93]">Kcal</p><p className="text-xs font-semibold">{Math.round(selected.calories * qty)}</p></div>
              <div className="bg-[#15151A] rounded-xl p-2"><p className="text-[10px] font-sans text-[#8E8E93]">Prot</p><p className="text-xs font-semibold text-[#E02030]">{Math.round(selected.protein * qty * 10) / 10}g</p></div>
              <div className="bg-[#15151A] rounded-xl p-2"><p className="text-[10px] font-sans text-[#8E8E93]">Carbs</p><p className="text-xs font-semibold">{Math.round(selected.carbs * qty * 10) / 10}g</p></div>
              <div className="bg-[#15151A] rounded-xl p-2"><p className="text-[10px] font-sans text-[#8E8E93]">Fat</p><p className="text-xs font-semibold">{Math.round(selected.fat * qty * 10) / 10}g</p></div>
            </div>
            <button onClick={() => { onAddFood(selected, qty); setSelected(null); }} className="w-full py-3 rounded-xl bg-[#E02030] text-xs font-semibold uppercase tracking-wider">
              Add to {mealName}
            </button>
          </div>
        </div>
      )}

      {showCustom && (
        <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-black/80 flex items-center justify-center p-5">
          <div className="w-full vt-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between"><h3 className="text-sm font-semibold">Custom Food</h3><button onClick={() => setShowCustom(false)}><X className="w-4 h-4 text-[#8E8E93]" /></button></div>
            <input placeholder="Food name" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs" />
            <input placeholder="Serving size" value={custom.serving} onChange={(e) => setCustom({ ...custom, serving: e.target.value })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Calories" value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} className="bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono" />
              <input type="number" placeholder="Protein (g)" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} className="bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono" />
              <input type="number" placeholder="Carbs (g)" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} className="bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono" />
              <input type="number" placeholder="Fat (g)" value={custom.fat} onChange={(e) => setCustom({ ...custom, fat: e.target.value })} className="bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono" />
            </div>
            <button
              onClick={() => {
                if (!custom.name.trim()) return;
                onCreateCustomFood({
                  id: `custom_${Date.now()}`,
                  name: custom.name.trim(),
                  serving: custom.serving || '1 serving',
                  calories: Number(custom.calories) || 0,
                  protein: Number(custom.protein) || 0,
                  carbs: Number(custom.carbs) || 0,
                  fat: Number(custom.fat) || 0,
                  category: 'Custom'
                });
                setShowCustom(false);
                setCustom({ name: '', serving: '1 serving', calories: '', protein: '', carbs: '', fat: '' });
              }}
              className="w-full py-2.5 rounded-xl bg-[#E02030] text-xs font-semibold"
            >
              Save Food
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PROGRESS TAB (OVERVIEW | V-TAPER | PHOTOS | RECOVERY)
// ============================================================================

function ProgressTabScreen({
  subTab,
  setSubTab,
  measurements,
  baselineWeight,
  workoutHistory,
  photos,
  todayRecovery,
  targets,
  weeklyCardioCount,
  onAddMeasurement,
  onAddPhoto,
  onDeletePhoto,
  onUpdateRecovery
}) {
  const [showLog, setShowLog] = useState(false);
  const [form, setForm] = useState({ date: getTodayKey(), weight: '', waist: '', shoulders: '', chest: '', arms: '', thighs: '' });
  const [photoAngle, setPhotoAngle] = useState('Front');
  const [sliderPos, setSliderPos] = useState(50);
  const fileRef = useRef(null);

  const sorted = useMemo(() => [...measurements].sort((a, b) => a.date.localeCompare(b.date)), [measurements]);
  const latest = sorted[sorted.length - 1] || null;
  const hasRatio = Boolean(latest && latest.shoulders > 0 && latest.waist > 0);
  const ratio = hasRatio ? (latest.shoulders / latest.waist).toFixed(2) : null;
  const posePhotos = photos.filter((p) => p.angle === photoAngle);

  // Weekly sets completed for V-Taper priority groups
  const weeklyGroupSets = useMemo(() => {
    const cutoff = getOffsetDateKey(-6);
    const counts = { side_delts: 0, lats: 0, upper_chest: 0 };
    workoutHistory.forEach((w) => {
      if (w.date >= cutoff) {
        w.exercises.forEach((ex) => {
          const grp = ex.focusGroup || EXERCISE_MAP[ex.id]?.focusGroup;
          if (grp && counts[grp] !== undefined) {
            counts[grp] += ex.sets.filter((s) => s.completed).length;
          }
        });
      }
    });
    return counts;
  }, [workoutHistory]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 600 / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        onAddPhoto({ id: `ph_${Date.now()}`, date: getTodayKey(), angle: photoAngle, dataUrl: canvas.toDataURL('image/jpeg', 0.72) });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Progress</h1>
        <button onClick={() => setShowLog(true)} className="px-3 py-1.5 rounded-xl bg-[#E02030] text-xs font-semibold flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Log Check-in
        </button>
      </div>

      <div className="grid grid-cols-4 bg-[#0E0E12] border border-white/[0.07] rounded-xl p-1">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'vtaper', label: 'V-Taper' },
          { id: 'photos', label: 'Photos' },
          { id: 'recovery', label: 'Recovery' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
              subTab === t.id ? 'bg-[#15151A] text-[#F5F5F7]' : 'text-[#8E8E93]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="vt-card rounded-2xl p-4">
              <p className="text-[10px] font-sans uppercase tracking-wider text-[#8E8E93]">Bodyweight</p>
              <p className="text-xl font-semibold mt-1">{latest?.weight || baselineWeight} kg</p>
              <p className="text-[10px] font-sans text-[#55555E] mt-0.5">{latest?.weight ? 'Latest check-in' : 'Starting baseline'}</p>
            </div>
            <div className="vt-card rounded-2xl p-4">
              <p className="text-[10px] font-sans uppercase tracking-wider text-[#8E8E93]">Waist</p>
              <p className="text-xl font-semibold mt-1">{latest?.waist ? `${latest.waist} cm` : '—'}</p>
              <p className="text-[10px] font-sans text-[#55555E] mt-0.5">{latest?.waist ? 'Latest check-in' : 'Not logged yet'}</p>
            </div>
          </div>

          <div className="vt-card rounded-2xl p-4">
            <p className="text-xs font-semibold mb-3">Weight Trend (kg)</p>
            {sorted.filter((m) => m.weight > 0).length < 2 ? (
              <p className="text-xs text-[#55555E] py-8 text-center">
                Baseline: {baselineWeight} kg. Log 2+ check-ins to populate your trend curve.
              </p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sorted.filter((m) => m.weight > 0).map((m) => ({ ...m, label: m.date.slice(5) }))}>
                    <CartesianGrid stroke="#1F1F24" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#55555E" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={['auto', 'auto']} stroke="#55555E" fontSize={10} tickLine={false} axisLine={false} width={32} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E0E12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }} />
                    <Line type="monotone" dataKey="weight" stroke="#E02030" strokeWidth={2} dot={{ r: 3, fill: '#E02030' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="vt-card rounded-2xl p-4">
            <p className="text-xs font-semibold mb-3">Waist Trend (cm)</p>
            {sorted.filter((m) => m.waist > 0).length < 2 ? (
              <p className="text-xs text-[#55555E] py-8 text-center">
                Log 2+ waist measurements to track fat-loss progress.
              </p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sorted.filter((m) => m.waist > 0).map((m) => ({ ...m, label: m.date.slice(5) }))}>
                    <CartesianGrid stroke="#1F1F24" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#55555E" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={['auto', 'auto']} stroke="#55555E" fontSize={10} tickLine={false} axisLine={false} width={32} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E0E12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }} />
                    <Line type="monotone" dataKey="waist" stroke="#F5F5F7" strokeWidth={2} dot={{ r: 3, fill: '#F5F5F7' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'vtaper' && (
        <div className="space-y-4">
          <div className="vt-card rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E02030]">SHOULDER-TO-WAIST RATIO</p>
                {hasRatio ? (
                  <div className="mt-2 flex items-baseline gap-2.5 font-mono tabular-nums">
                    <span className="text-3xl font-semibold">{ratio}</span>
                    <span className="text-xs text-[#8E8E93]">({latest.shoulders} cm / {latest.waist} cm)</span>
                  </div>
                ) : (
                  <div className="mt-2">
                    <p className="text-base font-semibold text-[#F5F5F7]">Measurements Required</p>
                    <p className="text-xs text-[#8E8E93] mt-1">Log both Shoulder and Waist circumferences via Log Check-in to compute your ratio.</p>
                  </div>
                )}
              </div>
              <MuscleAnatomyImage type="vtaper_logo" size="sm" priority="low" className="shrink-0 opacity-90" />
            </div>
            <p className="text-[10px] text-[#55555E] mt-3 pt-3 border-t border-white/[0.06]">
              Structural proportion metric only—not a scientific measure of attractiveness.
            </p>
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">WEEKLY V-TAPER WORKING SETS</p>
            {[
              { key: 'side_delts', label: 'Side Delts', target: 10 },
              { key: 'lats', label: 'Lats & Back Width', target: 14 },
              { key: 'upper_chest', label: 'Upper Chest', target: 11 }
            ].map((g) => (
              <div key={g.key} className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span className="font-sans text-[#D1D1D6]">{g.label}</span>
                  <span>{weeklyGroupSets[g.key]} <span className="text-[#55555E]">/ {g.target} sets</span></span>
                </div>
                <ProgressBar value={weeklyGroupSets[g.key]} max={g.target} />
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'photos' && (
        <div className="space-y-4">
          <div className="vt-card rounded-xl p-3.5 flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#E02030] shrink-0" />
            <p className="text-[11px] text-[#8E8E93]">
              <strong className="text-[#F5F5F7]">Private · Stored locally on your device only.</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1.5 flex-1">
              {['Front', 'Side', 'Back'].map((a) => (
                <button
                  key={a}
                  onClick={() => setPhotoAngle(a)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                    photoAngle === a ? 'bg-[#15151A] border-white/[0.15] text-white' : 'bg-[#0E0E12] border-white/[0.07] text-[#8E8E93]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            <button onClick={() => fileRef.current?.click()} className="px-3.5 py-2 rounded-xl bg-[#E02030] text-xs font-semibold flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" /> Upload
            </button>
          </div>

          {posePhotos.length < 2 ? (
            <div className="vt-card rounded-2xl p-6 text-center space-y-3">
              <p className="text-xs text-[#8E8E93]">
                Upload 2+ <strong className="text-white">{photoAngle}</strong> photos to unlock the Before &amp; After comparison slider.
              </p>
              {posePhotos.length === 1 && (
                <div className="relative inline-block">
                  <img src={posePhotos[0].dataUrl} alt="Progress" className="w-44 h-56 object-cover rounded-xl border border-white/[0.1]" />
                  <button onClick={() => onDeletePhoto(posePhotos[0].id)} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 text-white"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              )}
            </div>
          ) : (
            <div className="vt-card rounded-2xl p-3 space-y-3">
              <div className="relative w-full h-72 rounded-xl overflow-hidden select-none">
                <img src={posePhotos[0].dataUrl} alt="After" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
                  <img src={posePhotos[posePhotos.length - 1].dataUrl} alt="Before" className="w-full h-full object-cover max-w-none" />
                </div>
                <div className="absolute top-0 bottom-0 w-0.5 bg-[#E02030]" style={{ left: `${sliderPos}%` }} />
              </div>
              <input type="range" min="0" max="100" value={sliderPos} onChange={(e) => setSliderPos(Number(e.target.value))} className="w-full accent-[#E02030]" />
            </div>
          )}
        </div>
      )}

      {subTab === 'recovery' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="vt-card rounded-2xl p-4">
              <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] mb-2 flex justify-between">Sleep (hrs) <Moon className="w-3.5 h-3.5" /></p>
              <input type="number" step="0.5" value={todayRecovery.sleepHours} onChange={(e) => onUpdateRecovery({ sleepHours: Number(e.target.value) })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-sm font-mono font-semibold" />
              <p className="text-[10px] text-[#55555E] mt-1.5">Target: 7–9h</p>
            </div>
            <div className="vt-card rounded-2xl p-4">
              <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] mb-2 flex justify-between">Steps <Footprints className="w-3.5 h-3.5" /></p>
              <input type="number" step="500" value={todayRecovery.steps} onChange={(e) => onUpdateRecovery({ steps: Number(e.target.value) })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-3 py-2 text-sm font-mono font-semibold" />
              <p className="text-[10px] text-[#55555E] mt-1.5">Target: {targets.steps.toLocaleString()}</p>
            </div>
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs font-semibold">Incline Walking Cardio</p>
                <p className="text-[11px] text-[#8E8E93]">20–25 min · 3×/week</p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#E02030]">{weeklyCardioCount}/{targets.cardioSessionsPerWeek} wk</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 20, 25, 30].map((m) => (
                <button
                  key={m}
                  onClick={() => onUpdateRecovery({ cardioMinutes: m })}
                  className={`py-2 rounded-xl text-xs font-mono border ${
                    todayRecovery.cardioMinutes === m ? 'bg-[#E02030] border-[#E02030] text-white' : 'bg-[#15151A] border-white/[0.07] text-[#8E8E93]'
                  }`}
                >
                  {m === 0 ? 'None' : `${m}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-4">
            {[
              { key: 'fatigue', label: 'Fatigue (1 Fresh – 5 Exhausted)' },
              { key: 'soreness', label: 'Soreness (1 None – 5 Severe)' }
            ].map((item) => (
              <div key={item.key}>
                <p className="text-[11px] text-[#8E8E93] mb-2">{item.label}</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      onClick={() => onUpdateRecovery({ [item.key]: v })}
                      className={`py-2 rounded-xl text-xs font-mono border ${
                        todayRecovery[item.key] === v ? 'bg-[#E02030] border-[#E02030] text-white' : 'bg-[#15151A] border-white/[0.07] text-[#8E8E93]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <textarea
              rows={2}
              placeholder="Recovery notes..."
              value={todayRecovery.notes || ''}
              onChange={(e) => onUpdateRecovery({ notes: e.target.value })}
              className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl p-3 text-xs text-white placeholder-[#55555E]"
            />
          </div>
        </div>
      )}

      {showLog && (
        <div className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-black/80 flex items-center justify-center p-5">
          <div className="w-full vt-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between"><h3 className="text-sm font-semibold">Log Body Check-in</h3><button onClick={() => setShowLog(false)}><X className="w-4 h-4 text-[#8E8E93]" /></button></div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { k: 'weight', l: 'Weight (kg)' },
                { k: 'waist', l: 'Waist (cm)' },
                { k: 'shoulders', l: 'Shoulders (cm)' },
                { k: 'chest', l: 'Chest (cm)' },
                { k: 'arms', l: 'Arms (cm)' },
                { k: 'thighs', l: 'Thighs (cm)' }
              ].map((f) => (
                <div key={f.k}>
                  <label className="block text-[10px] text-[#8E8E93] mb-1">{f.l}</label>
                  <input type="number" step="0.1" value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-2.5 py-2 text-xs font-mono" />
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                onAddMeasurement({
                  id: `m_${Date.now()}`,
                  date: form.date,
                  weight: Number(form.weight) || 0,
                  waist: Number(form.waist) || 0,
                  shoulders: Number(form.shoulders) || 0,
                  chest: Number(form.chest) || 0,
                  arms: Number(form.arms) || 0,
                  thighs: Number(form.thighs) || 0
                });
                setShowLog(false);
              }}
              className="w-full py-3 rounded-xl bg-[#E02030] text-xs font-semibold"
            >
              Save Check-in
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// COACH TAB (AI COACH | PROFILE & SETTINGS)
// ============================================================================

function CoachAndProfileTab({
  subTab,
  setSubTab,
  state,
  todaySplit,
  todayNutrition,
  todayRecovery,
  weeklySessionCount,
  latestMeasurement,
  onUpdateProfile,
  onUpdateTargets,
  onLaunchWizard,
  onResetAll
}) {
  const [messages, setMessages] = useState([
    { role: 'model', text: 'I analyze your actual V-TAPER logs. I distinguish recorded data from baseline estimates and never fabricate history. Ask me anything about your training, nutrition, or V-taper.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [pForm, setPForm] = useState({ ...state.profile });
  const [tForm, setTForm] = useState({ ...state.targets });
  const [confirmReset, setConfirmReset] = useState(false);

  const prompts = [
    'What should I train today?',
    'How much protein do I have left?',
    'Should I increase my weights?',
    'Priorities for my V-taper',
    'Suggest a Kerala high-protein meal'
  ];

  const sendMessage = async (override) => {
    const q = (override || input).trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    const snapshot = {
      baselineProfile: state.profile,
      targets: state.targets,
      todayScheduledWorkout: `${todaySplit.title} (${todaySplit.focus})`,
      recordedWeeklySessions: `${weeklySessionCount}/6`,
      totalRecordedWorkouts: state.workoutHistory.length,
      todayRecordedNutrition: {
        calories: todayNutrition.totals.calories,
        protein: todayNutrition.totals.protein,
        remainingCalories: Math.max(0, state.targets.calories - todayNutrition.totals.calories),
        remainingProtein: Math.max(0, Math.round(state.targets.protein - todayNutrition.totals.protein)),
        waterMl: todayNutrition.waterMl
      },
      latestRecordedMeasurement: latestMeasurement || 'None logged yet',
      todayRecovery
    };

    const systemPrompt = `You are the V-TAPER AI Physique Coach. Concise, disciplined, evidence-based.
RULES:
- Clearly distinguish between RECORDED DATA and baseline estimates.
- NEVER invent workout history, meals, or measurements not present in the JSON snapshot.
- User Snapshot: ${JSON.stringify(snapshot)}`;

    const apiKey = '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: q }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          setMessages((prev) => [...prev, { role: 'model', text: reply }]);
          ok = true;
        }
      } catch (e) {
        if (attempt < 2) await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }

    if (!ok) {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Unable to reach the Gemini AI service right now. Check your connection and try again.' }
      ]);
    }
    setLoading(false);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vtaper-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <div className="grid grid-cols-2 bg-[#0E0E12] border border-white/[0.07] rounded-xl p-1">
        {[
          { id: 'coach', label: 'AI Coach' },
          { id: 'profile', label: 'Profile' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
              subTab === t.id ? 'bg-[#15151A] text-[#F5F5F7]' : 'text-[#8E8E93]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'coach' ? (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {prompts.map((p) => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                className="px-3 py-1.5 rounded-xl bg-[#0E0E12] border border-white/[0.08] hover:border-[#E02030] text-[11px] text-[#D1D1D6] whitespace-nowrap transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-3 min-h-[340px] max-h-[440px] overflow-y-auto no-scrollbar">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`text-xs leading-relaxed p-3 rounded-xl whitespace-pre-wrap ${
                  m.role === 'user' ? 'bg-[#E02030] text-white ml-8' : 'bg-[#15151A] border border-white/[0.06] text-[#F5F5F7] mr-6'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="h-8 w-36 bg-[#15151A] rounded-xl animate-pulse" />}
          </div>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask your V-TAPER coach..."
              className="flex-1 bg-[#0E0E12] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#55555E] focus:outline-none focus:border-[#E02030]"
            />
            <button onClick={() => sendMessage()} disabled={loading} className="px-4 rounded-xl bg-[#E02030] disabled:opacity-50 text-white">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="vt-card rounded-2xl p-4 space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">ATHLETE BASELINE</p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { k: 'age', l: 'Age' },
                { k: 'heightCm', l: 'Height (cm)' },
                { k: 'weightKg', l: 'Start Wt (kg)' }
              ].map((f) => (
                <div key={f.k}>
                  <label className="block text-[10px] text-[#8E8E93] mb-1">{f.l}</label>
                  <input type="number" step="0.1" value={pForm[f.k]} onChange={(e) => setPForm({ ...pForm, [f.k]: Number(e.target.value) })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-2.5 py-2 text-xs font-mono" />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-[10px] text-[#8E8E93] mb-1.5">Training Phase</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'standard', label: 'Standard (1–2 RIR)' },
                  { id: 'return_from_break', label: 'Return from Break (3 RIR)' }
                ].map((ph) => (
                  <button
                    key={ph.id}
                    onClick={() => setPForm({ ...pForm, trainingPhase: ph.id })}
                    className={`py-2 px-2 rounded-xl text-[11px] font-medium border ${
                      pForm.trainingPhase === ph.id ? 'bg-[#E02030]/15 border-[#E02030] text-white' : 'bg-[#15151A] border-white/[0.07] text-[#8E8E93]'
                    }`}
                  >
                    {ph.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => onUpdateProfile(pForm)} className="w-full py-2.5 rounded-xl bg-[#15151A] border border-white/[0.1] hover:border-[#E02030] text-xs font-semibold">
              Save Profile
            </button>
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">DAILY TARGETS</p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { k: 'calories', l: 'Calories (kcal)' },
                { k: 'protein', l: 'Protein (g)' },
                { k: 'fat', l: 'Fat (g)' },
                { k: 'waterMl', l: 'Water (ml)' },
                { k: 'steps', l: 'Steps' },
                { k: 'sleepHours', l: 'Sleep (hrs)' }
              ].map((f) => (
                <div key={f.k}>
                  <label className="block text-[10px] text-[#8E8E93] mb-1">{f.l}</label>
                  <input type="number" value={tForm[f.k]} onChange={(e) => setTForm({ ...tForm, [f.k]: Number(e.target.value) })} className="w-full bg-[#15151A] border border-white/[0.08] rounded-xl px-2.5 py-2 text-xs font-mono" />
                </div>
              ))}
            </div>
            <button onClick={() => onUpdateTargets(tForm)} className="w-full py-2.5 rounded-xl bg-[#E02030] text-xs font-semibold">
              Save Targets
            </button>
          </div>

          <div className="vt-card rounded-2xl p-4 space-y-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8E93]">SYSTEM & DATA</p>
            <button onClick={onLaunchWizard} className="w-full py-2.5 px-3 rounded-xl bg-[#15151A] text-xs flex items-center justify-between">
              <span>Run Setup Wizard</span>
              <Sliders className="w-3.5 h-3.5 text-[#8E8E93]" />
            </button>
            <button onClick={exportBackup} className="w-full py-2.5 px-3 rounded-xl bg-[#15151A] text-xs flex items-center justify-between">
              <span>Export JSON Backup</span>
              <Download className="w-3.5 h-3.5 text-[#8E8E93]" />
            </button>
            {!confirmReset ? (
              <button onClick={() => setConfirmReset(true)} className="w-full py-2.5 px-3 rounded-xl bg-[#15151A] text-xs text-[#E02030] text-left font-medium">
                Reset All Data
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setConfirmReset(false)} className="flex-1 py-2 rounded-xl bg-[#15151A] text-xs text-[#8E8E93]">Cancel</button>
                <button onClick={() => { onResetAll(); setConfirmReset(false); }} className="flex-1 py-2 rounded-xl bg-[#E02030] text-xs font-semibold">Confirm Reset</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// OPTIONAL SETUP WIZARD (LAUNCHABLE FROM PROFILE / SETTINGS)
// ============================================================================

function SetupWizardScreen({ profile, targets, onClose, onSave }) {
  const [p, setP] = useState({ ...profile });
  const [t, setT] = useState({ ...targets });

  return (
    <div className="flex flex-col min-h-screen bg-[#060608] p-5">
      <div className="flex items-center justify-between mb-6">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E02030]">SETUP WIZARD</span>
        <button onClick={onClose} className="text-[#8E8E93]"><X className="w-4 h-4" /></button>
      </div>
      <div className="space-y-5 flex-1">
        <div>
          <h1 className="text-xl font-semibold">Configure Your Baseline</h1>
          <p className="text-xs text-[#8E8E93] mt-1">Adjust your starting stats and recomposition targets.</p>
        </div>
        <div className="vt-card rounded-2xl p-4 grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[10px] text-[#8E8E93] mb-1">Age</label>
            <input type="number" value={p.age} onChange={(e) => setP({ ...p, age: Number(e.target.value) })} className="w-full bg-[#15151A] rounded-xl px-2.5 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-[10px] text-[#8E8E93] mb-1">Height (cm)</label>
            <input type="number" value={p.heightCm} onChange={(e) => setP({ ...p, heightCm: Number(e.target.value) })} className="w-full bg-[#15151A] rounded-xl px-2.5 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-[10px] text-[#8E8E93] mb-1">Weight (kg)</label>
            <input type="number" step="0.1" value={p.weightKg} onChange={(e) => setP({ ...p, weightKg: Number(e.target.value) })} className="w-full bg-[#15151A] rounded-xl px-2.5 py-2 text-xs font-mono" />
          </div>
        </div>
        <div className="vt-card rounded-2xl p-4 grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] text-[#8E8E93] mb-1">Calories (kcal)</label>
            <input type="number" value={t.calories} onChange={(e) => setT({ ...t, calories: Number(e.target.value) })} className="w-full bg-[#15151A] rounded-xl px-2.5 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-[10px] text-[#8E8E93] mb-1">Protein (g)</label>
            <input type="number" value={t.protein} onChange={(e) => setT({ ...t, protein: Number(e.target.value) })} className="w-full bg-[#15151A] rounded-xl px-2.5 py-2 text-xs font-mono" />
          </div>
        </div>
      </div>
      <button onClick={() => onSave(p, t)} className="w-full py-3.5 rounded-xl bg-[#E02030] text-xs font-semibold uppercase tracking-[0.14em]">
        Save & Return
      </button>
    </div>
  );
}