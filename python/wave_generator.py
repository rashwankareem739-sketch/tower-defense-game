"""
wave_generator.py
-----------------
Tower Defense Game - Wave Configuration Generator (Python Utility)

This script generates balanced wave configurations for the tower defense game.
It outputs JSON that can be copied into wave.js (WAVE_CONFIGS array).

Usage:
    python wave_generator.py
    python wave_generator.py --waves 15 --output waves.json

Object-Oriented Design:
    - WaveConfig: Represents a single wave's enemy groups
    - EnemyGroup: A group of one enemy type in a wave
    - WaveGenerator: Generates a full campaign of waves with scaling difficulty
"""

import json
import argparse
import math
from dataclasses import dataclass, field
from typing import List


# ---------------------------------------------------------------
# Data Classes
# ---------------------------------------------------------------

@dataclass
class EnemyGroup:
    """Represents a group of enemies of one type in a wave."""
    enemy_type: str
    count: int
    interval: float  # seconds between spawns in this group

    def to_dict(self) -> dict:
        return {
            "type": self.enemy_type,
            "count": self.count,
            "interval": round(self.interval, 2)
        }


@dataclass
class WaveConfig:
    """Represents all enemy groups for a single wave."""
    wave_number: int
    groups: List[EnemyGroup] = field(default_factory=list)

    def add_group(self, enemy_type: str, count: int, interval: float):
        self.groups.append(EnemyGroup(enemy_type, count, interval))

    def total_enemies(self) -> int:
        return sum(g.count for g in self.groups)

    def to_dict(self) -> list:
        return [g.to_dict() for g in self.groups]

    def __repr__(self) -> str:
        return (f"Wave {self.wave_number}: {self.total_enemies()} enemies | "
                + " + ".join(f"{g.count}x {g.enemy_type}" for g in self.groups))


# ---------------------------------------------------------------
# Wave Generator
# ---------------------------------------------------------------

class WaveGenerator:
    """
    Generates a sequence of waves with increasing difficulty.

    Difficulty scaling:
    - Early waves (1-3):  basic enemies only
    - Mid waves (4-6):    introduce fast + tank enemies
    - Late waves (7-9):   mix of all types, higher counts
    - Final wave (10+):   boss enemy + heavy mix
    """

    ENEMY_TYPES = ['basic', 'fast', 'tank', 'boss']

    def __init__(self, num_waves: int = 10):
        self.num_waves = num_waves
        self.waves: List[WaveConfig] = []

    def generate(self) -> List[WaveConfig]:
        """Generate all wave configurations."""
        self.waves = []
        for i in range(1, self.num_waves + 1):
            wave = self._generate_wave(i)
            self.waves.append(wave)
            print(wave)
        return self.waves

    def _generate_wave(self, wave_num: int) -> WaveConfig:
        """Build a single wave based on wave number."""
        wave = WaveConfig(wave_num)
        progress = wave_num / self.num_waves  # 0.0 to 1.0

        # --- Basic enemies (always present, scale up) ---
        basic_count = int(6 + wave_num * 1.8)
        basic_interval = max(0.4, 1.3 - wave_num * 0.08)
        wave.add_group('basic', basic_count, basic_interval)

        # --- Fast enemies (introduced wave 2+) ---
        if wave_num >= 2:
            fast_count = int(2 + wave_num * 0.8)
            fast_interval = max(0.5, 1.5 - wave_num * 0.07)
            wave.add_group('fast', fast_count, fast_interval)

        # --- Tank enemies (introduced wave 4+) ---
        if wave_num >= 4:
            tank_count = max(1, int(wave_num * 0.5))
            tank_interval = max(1.5, 3.5 - wave_num * 0.15)
            wave.add_group('tank', tank_count, tank_interval)

        # --- Boss enemy (final wave only) ---
        if wave_num == self.num_waves:
            wave.add_group('boss', 1, 5.0)

        return wave

    def to_js_array(self) -> str:
        """Format waves as JavaScript array string for wave.js."""
        lines = ["const WAVE_CONFIGS = ["]
        for i, wave in enumerate(self.waves):
            comment = f"  // Wave {wave.wave_number} — {wave.total_enemies()} enemies"
            groups_str = json.dumps(wave.to_dict(), separators=(', ', ': '))
            comma = "," if i < len(self.waves) - 1 else ""
            lines.append(f"{comment}")
            lines.append(f"  {groups_str}{comma}")
        lines.append("];")
        return "\n".join(lines)

    def to_json(self) -> str:
        """Export waves as JSON."""
        data = {
            "num_waves": self.num_waves,
            "waves": [
                {
                    "wave": w.wave_number,
                    "total_enemies": w.total_enemies(),
                    "groups": w.to_dict()
                }
                for w in self.waves
            ]
        }
        return json.dumps(data, indent=2)


# ---------------------------------------------------------------
# Main
# ---------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Tower Defense Wave Generator")
    parser.add_argument('--waves',  type=int, default=10,   help='Number of waves to generate')
    parser.add_argument('--output', type=str, default=None, help='Output JSON file path')
    parser.add_argument('--js',     action='store_true',    help='Print JS array format instead of JSON')
    args = parser.parse_args()

    print(f"\n=== Tower Defense Wave Generator ===")
    print(f"Generating {args.waves} waves...\n")

    generator = WaveGenerator(num_waves=args.waves)
    generator.generate()

    print("\n--- Summary ---")
    for wave in generator.waves:
        print(f"  Wave {wave.wave_number:2d}: {wave.total_enemies():3d} total enemies")

    if args.js:
        print("\n--- JavaScript WAVE_CONFIGS Array ---")
        print(generator.to_js_array())
    elif args.output:
        with open(args.output, 'w') as f:
            f.write(generator.to_json())
        print(f"\nSaved to {args.output}")
    else:
        print("\n--- JSON Output ---")
        print(generator.to_json())


if __name__ == '__main__':
    main()