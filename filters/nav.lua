-- A small bar at the top of each reading page: back to the course home page, and
-- (on a lecture) over to the same lecture as slides, or (on a case study) to the list of
-- cases. Slides stay as they are.

local function bar(links)
  return pandoc.RawBlock("html",
    '<nav class="course-nav" aria-label="Course">' .. table.concat(links, "") .. '</nav>')
end

function Pandoc(doc)
  if not quarto.doc.is_format("html") or quarto.doc.is_format("revealjs") then
    return nil
  end
  local input = quarto.doc.input_file or ""
  local name = input:match("([^/\\]+)%.qmd$") or ""
  local in_lectures = input:match("[/\\]lectures[/\\][^/\\]+$") ~= nil

  local in_cases = input:match("[/\\]cases[/\\][^/\\]+$") ~= nil

  if (name == "index" and not in_cases) or name:sub(1, 1) == "_" then
    return nil
  end

  local home = (in_lectures or in_cases) and "../index.html" or "index.html"
  local links = {
    '<a class="course-nav-home" href="' .. home .. '">&larr; Computing Concepts</a>',
  }
  if in_lectures then
    links[#links + 1] = '<span class="course-nav-spacer"></span>'
    links[#links + 1] = '<a class="course-nav-alt" href="' .. name .. '.html">Open as slides</a>'
  end
  if in_cases and name ~= "index" then
    links[#links + 1] = '<span class="course-nav-spacer"></span>'
    links[#links + 1] = '<a class="course-nav-alt" href="index.html">All case studies</a>'
  end
  doc.blocks:insert(1, bar(links))
  return doc
end
