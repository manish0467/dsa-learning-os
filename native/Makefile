PREFIX ?= $(HOME)/.local
DATADIR ?= $(PREFIX)/share

.PHONY: build check test install
build:
	bin/b build --dev -o dsaos

check:
	bin/b check

test: check
	bin/b test

install: dsaos
	install -Dm755 dsaos "$(DESTDIR)$(PREFIX)/bin/dsaos"
	install -Dm644 share/dsaos.desktop "$(DESTDIR)$(DATADIR)/applications/dsaos.desktop"
	install -Dm644 ../public/logo.svg "$(DESTDIR)$(DATADIR)/icons/hicolor/scalable/apps/dsaos.svg"

dsaos: *.blood package.lock bin/cc bin/b
	bin/b build --dev -o dsaos
