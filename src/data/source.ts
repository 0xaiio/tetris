/**
 * Verbatim copy of the reference program, so the page can show what actually
 * runs. `src/data/source.test.ts` fails if this copy drifts from the file.
 */
export const SOURCE_PATH =
  "D:\\Courses\\cpp\\cpp-hw\\20261201-1500-contest-20-problems\\solution\\tetris.cpp";

export const REFERENCE_SOURCE = `// File: tetris.cpp
// Simulate I-piece falling on an unlimited-height board, clear full rows,
// and print the final board. Row 0 of \`grid\` is the bottom row.
#include <iostream>
#include <string>
#include <vector>

int stack_height(const std::vector<std::string>& grid, int col);
void ensure_row(std::vector<std::string>& grid, int row, int width);

int main() {
  int width{};
  int pieces{};
  std::cin >> width >> pieces;

  std::vector<std::string> grid;
  int cleared{0};

  for (int piece{0}; piece < pieces; ++piece) {
    int flag{};
    int pos{};
    std::cin >> flag >> pos;
    const int col{pos - 1};

    if (flag == 0) {
      // Horizontal I-piece: four consecutive columns, one row tall.
      int land{0};
      for (int offset{0}; offset < 4; ++offset) {
        const int height{stack_height(grid, col + offset)};
        if (height > land) {
          land = height;
        }
      }
      ensure_row(grid, land, width);
      for (int offset{0}; offset < 4; ++offset) {
        grid[land][col + offset] = '#';
      }
    } else {
      // Vertical I-piece: one column, four rows tall.
      const int land{stack_height(grid, col)};
      for (int offset{0}; offset < 4; ++offset) {
        ensure_row(grid, land + offset, width);
        grid[land + offset][col] = '#';
      }
    }

    // Drop every fully occupied row; rows above slide down.
    std::vector<std::string> kept;
    for (int row{0}; row < static_cast<int>(grid.size()); ++row) {
      if (grid[row].find('.') != std::string::npos) {
        kept.push_back(grid[row]);
      }
    }
    cleared += static_cast<int>(grid.size()) - static_cast<int>(kept.size());
    grid = kept;
  }

  const int height{static_cast<int>(grid.size())};
  std::cout << height << ' ' << cleared << '\\n';
  for (int row{height - 1}; row >= 0; --row) {
    std::cout << grid[row] << '\\n';
  }

  return 0;
}

// Number of occupied cells above the floor in column \`col\`.
int stack_height(const std::vector<std::string>& grid, int col) {
  int height{0};
  for (int row{0}; row < static_cast<int>(grid.size()); ++row) {
    if (grid[row][col] == '#') {
      height = row + 1;
    }
  }
  return height;
}

// Append empty rows until \`row\` exists.
void ensure_row(std::vector<std::string>& grid, int row, int width) {
  while (static_cast<int>(grid.size()) <= row) {
    grid.emplace_back(width, '.');
  }
}
`;

export type Region = "land" | "clear" | "print";

/** 1-based inclusive line ranges, matching the copy above. */
export const SOURCE_REGIONS: Record<Region, readonly [number, number]> = {
  land: [25, 45],
  clear: [47, 55],
  print: [58, 62],
};

export const REGION_LABELS: Record<Region, string> = {
  land: "求落点",
  clear: "消行",
  print: "按格式输出",
};
