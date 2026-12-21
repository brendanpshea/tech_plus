-- Course-wide conventions for lectures, applied in both formats.
--
--   ::: {.answer}    slides: revealed on click.   reading: a "Show answer" toggle.
--   ::: {.glossary}  slides: each definition revealed on click, for self-testing.
--   ::: {.more}      slides: left out.            reading: shown, for depth and detail.
--   ::: {.steps}     a worked example as a table, one row per step.
--                    slides: the header shows, then each row on click.  reading: all shown.
--   ::: {.calc kind="bandwidth"}   a calculator (theme/calc.js), the same in both formats;
--                    its other attributes preset the inputs, e.g. width="3840".
--   ::: {.lab kind="sorter"}       a hands-on lab (theme/labs/<kind>.js), the same in both
--                    formats: things to click and move, with the result shown visually.
--   ::: {.game kind="bigger"}      a game (theme/games/<kind>.js): a goal, a score, and a
--                    game code that makes each play different. See docs/games.md.
--   ## Title {.reading-only}       a slide left out of the slides and kept in the reading:
--                    a self-check for a student studying alone, for instance.
--   ::: {.notes}     not used: slides carry themselves. Warns, so the text isn't lost.
--   . . .            slides: a pause.             reading: removed (it would print as dots).
--   A. B. C. lists   wrapped in .upper-alpha so the letters stay capitals (browsers
--                    match the type attribute without regard to case).
--   images           warn at render time when an image has no fig-alt (alt text);
--                    use fig-alt="" for a purely decorative image.

local function is_slides()
  return quarto.doc.is_format("revealjs")
end

-- Games whose content is a separate file, theme/games/<kind>-tickets.js.
local GAME_DATA = { helpdesk = true }

-- Games built on the build-run-revise shell, theme/games/run.js (docs/games.md).
local GAME_SHELL = { osday = true, tidy = true, outfit = true, wireup = true, setup = true, openwifi = true, relocate = true }

local function fragment(blocks)
  return pandoc.Div(blocks, pandoc.Attr("", { "fragment" }))
end

function Div(div)
  if div.classes:includes("answer") then
    if is_slides() then
      div.classes:insert("fragment")
      return div
    end
    return {
      pandoc.RawBlock("html", '<details class="answer"><summary>Show answer</summary>'),
      div,
      pandoc.RawBlock("html", "</details>"),
    }
  end

  if div.classes:includes("glossary") and is_slides() then
    return div:walk {
      DefinitionList = function(list)
        for _, item in ipairs(list.content) do
          local definitions = item[2]
          for i, definition in ipairs(definitions) do
            definitions[i] = { fragment(definition) }
          end
        end
        return list
      end,
    }
  end

  if div.classes:includes("steps") and is_slides() then
    return div:walk {
      Table = function(tbl)
        for _, body in ipairs(tbl.bodies) do
          for _, row in ipairs(body.body) do
            row.attr.classes:insert("fragment")
          end
        end
        return tbl
      end,
    }
  end

  if div.classes:includes("calc") then
    -- Paths are relative to this filter. Quarto adds the files only to pages that use them.
    quarto.doc.add_html_dependency({
      name = "course-calc",
      version = "1.0.0",
      scripts = { { path = "../theme/calc.js", afterBody = true } },
      stylesheets = { "../theme/calc.css" },
    })
    local data = {}
    for key, value in pairs(div.attributes) do
      local escaped = value:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;")
      table.insert(data, string.format(' data-%s="%s"', key, escaped))
    end
    table.sort(data)
    return pandoc.RawBlock("html", '<div class="calc"' .. table.concat(data) ..
      '><noscript>This calculator needs JavaScript.</noscript></div>')
  end

  if div.classes:includes("lab") then
    -- A lab is a hands-on widget: theme/labs/<kind>.js builds it, with theme/labs/<kind>.css
    -- on top of the shared theme/labs/lab.css. data-root is the path from this page back
    -- to the project root, so a lab can load the course's sprites (images/props, ...).
    local kind = div.attributes.kind or ""
    quarto.doc.add_html_dependency({
      name = "course-lab",
      version = "1.0.0",
      stylesheets = { "../theme/labs/lab.css" },
    })
    quarto.doc.add_html_dependency({
      name = "course-lab-" .. kind,
      version = "1.0.0",
      scripts = { { path = "../theme/labs/" .. kind .. ".js", afterBody = true } },
      stylesheets = { "../theme/labs/" .. kind .. ".css" },
    })
    local input = quarto.doc.input_file or ""
    local in_lectures = input:match("[/\\]lectures[/\\][^/\\]+$") ~= nil
    local data = { string.format(' data-root="%s"', in_lectures and "../" or "") }
    for key, value in pairs(div.attributes) do
      local escaped = value:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;")
      table.insert(data, string.format(' data-%s="%s"', key, escaped))
    end
    table.sort(data)
    return pandoc.RawBlock("html", '<div class="lab"' .. table.concat(data) ..
      '><noscript>This lab needs JavaScript.</noscript></div>')
  end

  if div.classes:includes("game") then
    -- A game is framed like a lab (theme/labs/lab.css), and adds theme/games/play.js
    -- (game codes and shared pieces), then theme/games/<kind>.js with its own styles.
    -- A game listed in GAME_DATA also loads theme/games/<kind>-tickets.js, its content.
    -- A game listed in GAME_SHELL also loads the shell, theme/games/run.js and run.css.
    local kind = div.attributes.kind or ""
    quarto.doc.add_html_dependency({
      name = "course-lab",
      version = "1.0.0",
      stylesheets = { "../theme/labs/lab.css" },
    })
    local scripts = { { path = "../theme/games/play.js", afterBody = true } }
    if GAME_DATA[kind] then
      table.insert(scripts, { path = "../theme/games/" .. kind .. "-tickets.js", afterBody = true })
    end
    local styles = { "../theme/games/game.css" }
    if GAME_SHELL[kind] then
      table.insert(scripts, { path = "../theme/games/run.js", afterBody = true })
      table.insert(styles, "../theme/games/run.css")
    end
    table.insert(scripts, { path = "../theme/games/" .. kind .. ".js", afterBody = true })
    table.insert(styles, "../theme/games/" .. kind .. ".css")
    quarto.doc.add_html_dependency({
      name = "course-game-" .. kind,
      version = "1.0.0",
      scripts = scripts,
      stylesheets = styles,
    })
    local input = quarto.doc.input_file or ""
    local in_lectures = input:match("[/\\]lectures[/\\][^/\\]+$") ~= nil
    local data = { string.format(' data-root="%s"', in_lectures and "../" or "") }
    for key, value in pairs(div.attributes) do
      local escaped = value:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;")
      table.insert(data, string.format(' data-%s="%s"', key, escaped))
    end
    table.sort(data)
    return pandoc.RawBlock("html", '<div class="lab game"' .. table.concat(data) ..
      '><noscript>This game needs JavaScript.</noscript></div>')
  end

  if div.classes:includes("more") and is_slides() then
    return {}
  end

  if div.classes:includes("notes") then
    quarto.log.warning("Speaker notes aren't used in this course, so students never see " ..
      "them. Put the text on the slide, or in a ::: {.more} block for the reading version.")
  end
end

-- Drop every {.reading-only} slide from the slides: its heading and all that follows, up
-- to the next slide or section heading.
function Pandoc(doc)
  if not is_slides() then
    return nil
  end
  local kept, skipping = {}, false
  for _, block in ipairs(doc.blocks) do
    if block.t == "Header" and block.level <= 2 then
      skipping = block.classes:includes("reading-only")
    end
    if not skipping then
      table.insert(kept, block)
    end
  end
  doc.blocks = kept
  return doc
end

-- Reading pages: a table wider than a phone scrolls inside its own box, not the whole page.
function Table(tbl)
  if not is_slides() and quarto.doc.is_format("html") then
    return pandoc.Div({ tbl }, pandoc.Attr("", { "table-scroll" }))
  end
end

function Para(para)
  if not is_slides() and pandoc.utils.stringify(para) == ". . ." then
    return {}
  end
end

function OrderedList(list)
  if list.style == "UpperAlpha" then
    return pandoc.Div({ list }, pandoc.Attr("", { "upper-alpha" }))
  end
end

function Image(image)
  if image.attributes["fig-alt"] == nil then
    quarto.log.warning("Image has no fig-alt (alt text): " .. image.src ..
      '. Describe what it shows, or use fig-alt="" if it is purely decorative.')
  end
end
