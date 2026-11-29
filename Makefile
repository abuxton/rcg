.DEFAULT_GOAL := help

BUNDLER_VERSION ?= 2.5.23
BUNDLE := bundle _$(BUNDLER_VERSION)_

.PHONY: help bootstrap build serve clean check test

help:
	@echo "Available tasks:"
	@echo "  make help      Show this help text"
	@echo "  make bootstrap Install compatible Bundler"
	@echo "  make build     Install gems and build the site"
	@echo "  make serve     Install gems and run local server with live reload"
	@echo "  make clean     Remove generated site artifacts"
	@echo "  make check     Build, then check posts, tags and internal links (same as CI)"
	@echo "  make test      Alias for check"

bootstrap:
	gem install bundler -v $(BUNDLER_VERSION) --no-document

build: bootstrap
	$(BUNDLE) install
	$(BUNDLE) exec jekyll build

serve: bootstrap
	$(BUNDLE) install
	$(BUNDLE) exec jekyll serve --livereload

clean:
	rm -rf _site .jekyll-metadata

check: build
	ruby scripts/check_posts.rb
	# gem exec installs html-proofer on first use and runs it without needing it on PATH
	gem exec -g html-proofer -v '~> 5.0' htmlproofer _site --disable-external --checks Links,Images,Scripts --ignore-urls '/^https?:/'

test: check
