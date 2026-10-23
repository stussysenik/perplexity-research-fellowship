PY := ./pipeline/.venv/bin/python

.PHONY: help install gate trace eval test test-py test-ui demo clean

help:
	@echo "make install   create the venv and install CPU torch + app dependencies"
	@echo "make gate      run the signal gate and write gate/report.json"
	@echo "make trace     freeze the real runs into trace/hero.json and app/src/trace.json"
	@echo "make eval      write eval/results.json and EVAL.md from the frozen trace"
	@echo "make test      run pytest, typecheck, build, and Playwright"
	@echo "make demo      serve the lab bench on http://localhost:5173"

install:
	python3 -m venv pipeline/.venv
	pipeline/.venv/bin/pip install --upgrade pip
	pipeline/.venv/bin/pip install torch==2.14.1 --index-url https://download.pytorch.org/whl/cpu
	pipeline/.venv/bin/pip install -r pipeline/requirements.txt
	npm --prefix app install

gate:
	$(PY) pipeline/scripts/run_gate.py

trace:
	$(PY) pipeline/scripts/make_trace.py

eval:
	$(PY) pipeline/scripts/run_eval.py

test: test-py test-ui

test-py:
	$(PY) -m pytest pipeline/tests -q

test-ui:
	npm --prefix app run typecheck
	npm --prefix app run build
	npm --prefix app run test:e2e

demo:
	npm --prefix app run dev -- --host 0.0.0.0

clean:
	rm -rf pipeline/.venv app/node_modules app/dist app/test-results app/playwright-report
