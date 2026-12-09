-- {{< lectures >}}: the lecture list on the course home page (index.qmd).
--
-- Reads curriculum/outline.yml for the units and lectures, in order. A lecture is
-- published when lectures/NN-<id>.qmd exists: it gets a card with its title-slide
-- scene, driving question, Tech+ objectives, and links to its slides and reading
-- version. Lectures not yet written are listed under their unit as "coming soon".
-- So the home page updates itself as lectures are added; nothing here to edit.

local function root()
  if quarto.project and quarto.project.directory then
    return quarto.project.directory .. "/"
  end
  return ""
end

local function read_file(path)
  local f = io.open(path, "r")
  if not f then return nil end
  local text = f:read("a")
  f:close()
  return text
end

-- Parse a YAML document (or a file's front matter) with pandoc's own YAML reader.
local function yaml_meta(text)
  return pandoc.read("---\n" .. text .. "\n---\n", "markdown").meta
end

local function front_matter(path)
  local text = read_file(path)
  if not text then return nil end
  local yaml = text:match("^%-%-%-\n(.-)\n%-%-%-")
  if not yaml then return {} end
  return yaml_meta(yaml)
end

local str = pandoc.utils.stringify

local function esc(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"):gsub('"', "&quot;"))
end

local function list_of(value)
  local out = {}
  if value == nil then return out end
  if type(value) == "table" and value.t == nil and #value > 0 then
    for _, v in ipairs(value) do out[#out + 1] = str(v) end
  else
    out[1] = str(value)
  end
  return out
end

local function card(n, lec, fm)
  local base = string.format("lectures/%02d-%s", n, str(lec.id))
  local title = fm.title and str(fm.title) or str(lec.title)
  local question = lec.question and str(lec.question) or ""
  local image = ""
  local attrs = fm["title-slide-attributes"]
  if attrs and attrs["data-background-image"] then
    local src = str(attrs["data-background-image"]):gsub("^%.%./", "")
    image = string.format('<img class="lec-art" src="%s" alt="" loading="lazy">', esc(src))
  end
  local chips = {}
  for _, obj in ipairs(list_of(fm["tech-plus"] or lec.primary)) do
    chips[#chips + 1] = '<li>' .. esc(obj) .. '</li>'
  end
  local objectives = ""
  if #chips > 0 then
    objectives = '<ul class="lec-objectives" aria-label="CompTIA Tech+ objectives">'
      .. '<li class="lec-objectives-label">Tech+</li>' .. table.concat(chips) .. '</ul>'
  end
  return table.concat({
    '<article class="lec-card">',
    '<div class="lec-art-wrap">', image, '</div>',
    '<div class="lec-body">',
    string.format('<p class="lec-number">Lecture %d</p>', n),
    string.format('<h4 class="lec-title"><a href="%s.notes.html">%s</a></h4>', base, esc(title)),
    question ~= "" and string.format('<p class="lec-question">%s</p>', esc(question)) or "",
    objectives,
    '<div class="lec-links">',
    string.format('<a class="btn-lec btn-slides" href="%s.html">Slides</a>', base),
    string.format('<a class="btn-lec btn-reading" href="%s.notes.html">Reading</a>', base),
    '</div></div></article>',
  })
end

local function render()
  local outline_text = read_file(root() .. "curriculum/outline.yml")
  if not outline_text then
    return pandoc.RawBlock("html", "<p>Lecture list unavailable.</p>")
  end
  local outline = yaml_meta(outline_text)

  local by_unit, order = {}, {}
  for _, u in ipairs(outline.units) do
    local id = str(u.id)
    order[#order + 1] = id
    by_unit[id] = { title = str(u.title), cards = {}, soon = {} }
  end

  local published = 0
  for n, lec in ipairs(outline.lectures) do
    local unit = by_unit[str(lec.unit)]
    local path = root() .. string.format("lectures/%02d-%s.qmd", n, str(lec.id))
    local fm = front_matter(path)
    if fm then
      published = published + 1
      unit.cards[#unit.cards + 1] = card(n, lec, fm)
    else
      unit.soon[#unit.soon + 1] = string.format(
        '<li><span class="soon-number">%d</span> %s</li>', n, esc(str(lec.title)))
    end
  end

  local html = {}
  for i, id in ipairs(order) do
    local unit = by_unit[id]
    html[#html + 1] = string.format(
      '<section class="unit%s" id="unit-%s"><h3 class="unit-title"><span class="unit-number">Unit %d</span> %s</h3>',
      #unit.cards == 0 and " unit-upcoming" or "", id, i, esc(unit.title))
    if #unit.cards > 0 then
      html[#html + 1] = '<div class="lec-grid">' .. table.concat(unit.cards) .. '</div>'
    end
    if #unit.soon > 0 then
      html[#html + 1] = '<div class="soon"><p class="soon-label">Coming soon</p><ol class="soon-list">'
        .. table.concat(unit.soon) .. '</ol></div>'
    end
    html[#html + 1] = '</section>'
  end

  local summary = string.format(
    '<p class="lec-count">%d of %d lectures published. More are added through the term.</p>',
    published, #outline.lectures)
  return pandoc.RawBlock("html", summary .. table.concat(html, "\n"))
end

return {
  ["lectures"] = function() return render() end,
}
