#!/usr/bin/env ruby
# frozen_string_literal: true

# Validate post front matter against the site's conventions:
#   - filename is YYYY-MM-DD-slug.md
#   - front matter parses as YAML
#   - `category: posts` (singular key)
#   - `tags` is a non-empty list, every tag is in _data/tags.yml
#   - no repository doc without front matter contains Liquid tags
#
# Usage: ruby scripts/check_posts.rb   (run from the repository root)

require "yaml"
require "date"

root = File.expand_path("..", __dir__)
vocab = YAML.safe_load_file(File.join(root, "_data/tags.yml")).values.flatten
errors = []

Dir[File.join(root, "_posts/*.md")].sort.each do |path|
  name = File.basename(path)
  errors << "#{name}: filename must be YYYY-MM-DD-slug.md" unless name.match?(/\A\d{4}-\d{2}-\d{2}-[\w-]+\.md\z/)

  text = File.read(path)
  match = text.match(/\A---\s*\n(.*?)\n---\s*\n/m)
  unless match
    errors << "#{name}: missing front matter"
    next
  end

  begin
    fm = YAML.safe_load(match[1], permitted_classes: [Date, Time]) || {}
  rescue Psych::Exception => e
    errors << "#{name}: front matter is not valid YAML (#{e.message.lines.first.strip})"
    next
  end

  errors << "#{name}: use `category:`, not `categories:`" if fm.key?("categories")
  errors << "#{name}: category must be `posts` (got #{fm["category"].inspect})" unless fm["category"] == "posts"

  tags = fm["tags"]
  if !tags.is_a?(Array) || tags.empty?
    errors << "#{name}: tags must be a non-empty list, e.g. tags: [\"ttrpg\", \"game-design\"]"
    next
  end
  errors << "#{name}: duplicate tags" if tags.uniq.size != tags.size
  (tags.map(&:to_s) - vocab).each do |tag|
    errors << "#{name}: tag #{tag.inspect} is not in _data/tags.yml"
  end
end

# Markdown files without front matter that Jekyll might render must not contain Liquid.
excluded = YAML.safe_load_file(File.join(root, "_config.yml")).fetch("exclude", [])
Dir.chdir(root) do
  Dir["**/*.md"].each do |path|
    next if path.start_with?("_posts/", "_drafts/", "_site/", "vendor/", "node_modules/")
    next if excluded.any? { |ex| path == ex || path.start_with?("#{ex}/") }
    text = File.read(path)
    next if text.start_with?("---")
    errors << "#{path}: contains Liquid ({% or {{) but has no front matter; add it to `exclude:` in _config.yml" if text.match?(/\{%|\{\{/)
  end
end

if errors.empty?
  puts "check_posts: #{Dir[File.join(root, "_posts/*.md")].size} posts OK"
else
  warn errors.map { |e| "  - #{e}" }
  warn "check_posts: #{errors.size} problem(s)"
  exit 1
end
