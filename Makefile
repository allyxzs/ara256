.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara256 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara256 demo

grafico:
	./bin/ara256 grafico assets/grafico.svg

serve:
	./bin/ara256 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara256 grafico /tmp/ara256-grafico-check.svg
	diff assets/grafico.svg /tmp/ara256-grafico-check.svg
	./bin/ara256 demo > /dev/null
	./bin/ara256 planejar exemplo/viagem.json > /dev/null

clean:
	rm -rf node_modules dist
