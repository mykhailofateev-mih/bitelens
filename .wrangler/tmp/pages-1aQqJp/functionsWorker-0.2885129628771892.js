var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// ../src/i18n/translations.ts
var ru = {
  appTitle: "BiteLens",
  today: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F",
  myDiet: "\u041C\u043E\u0439 \u0440\u0430\u0446\u0438\u043E\u043D",
  goalLose: "\u0421\u0431\u0440\u043E\u0441 \u0432\u0435\u0441\u0430",
  goalGain: "\u041D\u0430\u0431\u043E\u0440 \u043C\u0430\u0441\u0441\u044B",
  goalMaintain: "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435",
  bmi: "\u0418\u041C\u0422",
  bmiUnderweight: "\u041D\u0435\u0434\u043E\u0431\u043E\u0440",
  bmiNormal: "\u041D\u043E\u0440\u043C\u0430",
  bmiOverweight: "\u041F\u0435\u0440\u0435\u0431\u043E\u0440",
  rabbitHelper: "\u041A\u0440\u043E\u043B\u0438\u043A-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A",
  catHelper: "\u0427\u0451\u0440\u043D\u044B\u0439 \u043A\u043E\u0442-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A",
  changeTheme: "\u0421\u043C\u0435\u043D\u0438\u0442\u044C \u0442\u0435\u043C\u0443",
  openProfile: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0440\u043E\u0444\u0438\u043B\u044C",
  language: "\u042F\u0437\u044B\u043A",
  caloriesEatenToday: "\u0421\u044A\u0435\u0434\u0435\u043D\u043E \u0437\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F",
  calories: "\u043A\u043A\u0430\u043B",
  protein: "\u0411\u0435\u043B\u043A\u0438",
  fat: "\u0416\u0438\u0440\u044B",
  carbs: "\u0423\u0433\u043B\u0435\u0432\u043E\u0434\u044B",
  proteinShort: "\u0411",
  fatShort: "\u0416",
  carbsShort: "\u0423",
  grams: "\u0433",
  undoMeal: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \xAB{name}\xBB",
  mealsEatenToday: "\u0421\u044A\u0435\u0434\u0435\u043D\u043E \u0441\u0435\u0433\u043E\u0434\u043D\u044F ({count})",
  noMeals: "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u043F\u0440\u0438\u0435\u043C\u043E\u0432 \u043F\u0438\u0449\u0438",
  deleteMeal: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C {name}",
  aiAssistant: "\u0418\u0418-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A",
  nutritionChat: "\u0427\u0430\u0442 \u043F\u043E \u043F\u0438\u0442\u0430\u043D\u0438\u044E",
  clear: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C",
  readyToLogFood: "\u0413\u043E\u0442\u043E\u0432 \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0435\u0434\u0443",
  chatWelcome: "\u041F\u0440\u0438\u0448\u043B\u0438 \u0444\u043E\u0442\u043E \u0438\u043B\u0438 \u043E\u043F\u0438\u0448\u0438 \u0431\u043B\u044E\u0434\u043E \u043E\u0431\u044B\u0447\u043D\u044B\u043C \u0442\u0435\u043A\u0441\u0442\u043E\u043C.",
  attachedFoodThumbnail: "\u041C\u0438\u043D\u0438\u0430\u0442\u044E\u0440\u0430 \u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u043E\u0433\u043E \u0431\u043B\u044E\u0434\u0430",
  analyzing: "\u0410\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u0443\u044E",
  takeOrUploadFood: "\u0421\u0444\u043E\u0442\u043A\u0430\u0442\u044C / \u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0435\u0434\u0443",
  attachedFood: "\u041F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u043E\u0435 \u0431\u043B\u044E\u0434\u043E",
  photoAttached: "\u0424\u043E\u0442\u043E \u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E",
  photoPrompt: "\u041D\u0430\u043F\u0438\u0448\u0438 \u0432\u043E\u043F\u0440\u043E\u0441 \u0438\u043B\u0438 \u043D\u0430\u0436\u043C\u0438 \u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
  removeAttachedPhoto: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u043E\u0435 \u0444\u043E\u0442\u043E",
  messagePlaceholder: "\u041D\u0430\u043F\u0438\u0448\u0438, \u0447\u0442\u043E \u0441\u044A\u0435\u043B...",
  sendMessage: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435",
  imageQuestion: "\u041E\u0446\u0435\u043D\u0438 \u044D\u0442\u043E \u0431\u043B\u044E\u0434\u043E \u0438 \u043F\u043E\u0441\u0447\u0438\u0442\u0430\u0439 \u041A\u0411\u0416\u0423.",
  imageMessageLabel: "[\u0424\u043E\u0442\u043E \u0431\u043B\u044E\u0434\u0430]",
  settings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
  profileAndApi: "\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u0438 API",
  close: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
  appTheme: "\u0422\u0435\u043C\u0430 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
  rabbit: "\u{1F430} \u041A\u0440\u043E\u043B\u0438\u043A",
  blackCat: "\u{1F408}\u200D\u2B1B \u0427\u0451\u0440\u043D\u044B\u0439 \u043A\u043E\u0442",
  gender: "\u041F\u043E\u043B",
  male: "\u041C\u0443\u0436\u0441\u043A\u043E\u0439",
  female: "\u0416\u0435\u043D\u0441\u043A\u0438\u0439",
  age: "\u0412\u043E\u0437\u0440\u0430\u0441\u0442",
  height: "\u0420\u043E\u0441\u0442",
  weight: "\u0412\u0435\u0441",
  years: "\u043B\u0435\u0442",
  centimeters: "\u0441\u043C",
  kilograms: "\u043A\u0433",
  activity: "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C",
  activitySedentary: "\u041C\u0438\u043D\u0438\u043C\u0430\u043B\u044C\u043D\u0430\u044F",
  activityLight: "\u041B\u0435\u0433\u043A\u0430\u044F",
  activityModerate: "\u0421\u0440\u0435\u0434\u043D\u044F\u044F",
  activityActive: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F",
  activityVeryActive: "\u041E\u0447\u0435\u043D\u044C \u0432\u044B\u0441\u043E\u043A\u0430\u044F",
  goal: "\u0426\u0435\u043B\u044C",
  goalOptionLose: "\u041F\u043E\u0445\u0443\u0434\u0435\u043D\u0438\u0435",
  goalOptionMaintain: "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435 \u0432\u0435\u0441\u0430",
  goalOptionGain: "\u041D\u0430\u0431\u043E\u0440 \u043C\u0430\u0441\u0441\u044B",
  personalApiKey: "\u0421\u0432\u043E\u0439 API-\u043A\u043B\u044E\u0447 (\u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E)",
  defaultApiInfo: "\u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0432\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u044B\u0439 \u0441\u0435\u0440\u0432\u0435\u0440 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F.",
  apiKeyPlaceholder: "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043B\u0438\u0447\u043D\u044B\u0439 API-\u043A\u043B\u044E\u0447",
  apiKeyStorageInfo: "\u041A\u043B\u044E\u0447 \u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0432 localStorage \u044D\u0442\u043E\u0433\u043E \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430.",
  save: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
  errorImageRead: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435",
  errorCanvasUnavailable: "\u0413\u0440\u0430\u0444\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D",
  errorGeminiApi: "\u041E\u0448\u0438\u0431\u043A\u0430 API Gemini ({status}){details}",
  errorGeminiEmpty: "Gemini \u043D\u0435 \u0432\u0435\u0440\u043D\u0443\u043B \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u044B\u0439 \u043E\u0442\u0432\u0435\u0442",
  errorGeminiRequest: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0431\u0440\u0430\u0442\u0438\u0442\u044C\u0441\u044F \u043A Gemini",
  errorImageProcess: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u0444\u043E\u0442\u043E",
  errorServerKeyMissing: "\u0421\u0435\u0440\u0432\u0435\u0440\u043D\u044B\u0439 GEMINI_API_KEY \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D",
  errorServerRequest: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u0437\u0430\u043F\u0440\u043E\u0441 \u043A Gemini",
  errorInvalidRequestBody: "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0437\u0430\u043F\u0440\u043E\u0441",
  promptLanguage: "\u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0441\u0442\u0440\u043E\u0433\u043E \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435. \u0412\u0441\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0435\u0434\u044B, \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u0431\u043B\u044E\u0434 \u0438 \u0441\u043E\u0432\u0435\u0442\u044B \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435.",
  promptRole: "\u0422\u044B \u0434\u0440\u0443\u0436\u0435\u043B\u044E\u0431\u043D\u044B\u0439 \u0438 \u0436\u0438\u0432\u043E\u0439 \u0444\u0438\u0442\u043D\u0435\u0441-\u043D\u0430\u043F\u0430\u0440\u043D\u0438\u043A.",
  promptStyle: "\u041E\u0431\u0449\u0430\u0439\u0441\u044F \u043A\u043E\u0440\u043E\u0442\u043A\u043E, \u043A\u0430\u043A \u0434\u0440\u0443\u0433 \u0432 \u043C\u0435\u0441\u0441\u0435\u043D\u0434\u0436\u0435\u0440\u0435. \u041D\u0435 \u043D\u0443\u0434\u0438 \u0438 \u043D\u0435 \u043C\u043E\u0440\u0430\u043B\u0438\u0437\u0438\u0440\u0443\u0439, \u043D\u0435 \u0447\u0438\u0442\u0430\u0439 \u043B\u0435\u043A\u0446\u0438\u0438. \u0411\u0443\u0434\u044C \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0449\u0438\u043C \u0438 \u043F\u0440\u0430\u043A\u0442\u0438\u0447\u043D\u044B\u043C.",
  promptProfile: "\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F:",
  promptGender: "\u043F\u043E\u043B",
  promptAge: "\u0432\u043E\u0437\u0440\u0430\u0441\u0442",
  promptHeight: "\u0440\u043E\u0441\u0442",
  promptWeight: "\u0432\u0435\u0441",
  promptActivity: "\u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C",
  promptGoal: "\u0446\u0435\u043B\u044C",
  promptEatenToday: "\u041A\u0411\u0416\u0423 \u0443\u0436\u0435 \u0441\u044A\u0435\u0434\u0435\u043D\u043E \u0437\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F:",
  promptCalories: "\u043A\u0430\u043B\u043E\u0440\u0438\u0438",
  promptProtein: "\u0431\u0435\u043B\u043A\u0438",
  promptFat: "\u0436\u0438\u0440\u044B",
  promptCarbs: "\u0443\u0433\u043B\u0435\u0432\u043E\u0434\u044B",
  promptFoodRules: "\u0415\u0441\u043B\u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u0444\u043E\u0442\u043E \u0438\u043B\u0438 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0435\u0434\u044B \u0438 \u043C\u043E\u0436\u043D\u043E \u043E\u0446\u0435\u043D\u0438\u0442\u044C \u0431\u043B\u044E\u0434\u043E:",
  promptFoodRule1: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439 FOOD_JSON \u0442\u043E\u043B\u044C\u043A\u043E \u0435\u0441\u043B\u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0440\u0435\u0430\u043B\u044C\u043D\u043E \u0441\u044A\u0435\u043B \u0438\u043B\u0438 \u0432\u044B\u043F\u0438\u043B \u043E\u0431\u044B\u0447\u043D\u0443\u044E \u0447\u0435\u043B\u043E\u0432\u0435\u0447\u0435\u0441\u043A\u0443\u044E \u0435\u0434\u0443 \u0438\u043B\u0438 \u043D\u0430\u043F\u0438\u0442\u043E\u043A \u0438\u043B\u0438 \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u0444\u043E\u0442\u043E \u0440\u0435\u0430\u043B\u044C\u043D\u043E\u0439 \u0435\u0434\u044B \u0441 \u044F\u0432\u043D\u044B\u043C \u043D\u0430\u043C\u0435\u0440\u0435\u043D\u0438\u0435\u043C \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0435\u0451 \u0432 \u0434\u043D\u0435\u0432\u043D\u043E\u0439 \u0440\u0430\u0446\u0438\u043E\u043D.",
  promptFoodRule2: "\u0415\u0441\u043B\u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u0444\u043E\u0442\u043E \u0441 \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u043C \u0432\u0440\u043E\u0434\u0435 \xAB\u043C\u043E\u0436\u043D\u043E \u043B\u0438 \u044D\u0442\u043E \u0435\u0441\u0442\u044C?\xBB \u0438\u043B\u0438 \xAB\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0442\u0443\u0442 \u043A\u0430\u043B\u043E\u0440\u0438\u0439?\xBB \u0438 \u043D\u0435 \u0433\u043E\u0432\u043E\u0440\u0438\u0442, \u0447\u0442\u043E \u0443\u0436\u0435 \u0441\u044A\u0435\u043B \u0431\u043B\u044E\u0434\u043E, \u0434\u0430\u0439 \u0440\u0430\u0437\u0431\u043E\u0440 \u0438 \u0441\u043E\u0432\u0435\u0442, \u043D\u043E \u041D\u0415 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 FOOD_JSON.",
  promptFoodRule3: "FOOD_JSON \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u0434\u043B\u044F \u0444\u043E\u0442\u043E-\u0432\u043E\u043F\u0440\u043E\u0441\u0430 \u0442\u043E\u043B\u044C\u043A\u043E \u0435\u0441\u043B\u0438 \u043F\u043E\u0434\u043F\u0438\u0441\u044C \u044F\u0432\u043D\u043E \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \u0441\u044A\u0435\u0434\u0435\u043D\u043D\u043E\u0435 \u0431\u043B\u044E\u0434\u043E.",
  promptFoodRule4: "\u041D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 FOOD_JSON \u043D\u0430 \u0433\u0438\u043F\u043E\u0442\u0435\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u0432\u0438\u0434\u0430 \xAB\u0430 \u043C\u043E\u0436\u043D\u043E \u0441\u044A\u0435\u0441\u0442\u044C...\xBB, \u0448\u0443\u0442\u043A\u0438 \u0438\u043B\u0438 \u043E\u0431\u0449\u0438\u0435 \u0441\u043E\u0432\u0435\u0442\u044B.",
  promptFoodRule5: "\u041D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u0437\u0430\u043F\u0438\u0441\u044C \u043F\u0440\u0438 \u043D\u0443\u043B\u0435\u0432\u044B\u0445 \u043A\u0430\u043B\u043E\u0440\u0438\u044F\u0445.",
  promptFoodRule6: "\u0415\u0441\u043B\u0438 \u043D\u0430 \u0444\u043E\u0442\u043E \u0442\u0435\u0445\u043D\u0438\u043A\u0430, \u0442\u0430\u043D\u043A, \u043C\u0435\u043C, \u043D\u0435\u0441\u044A\u0435\u0434\u043E\u0431\u043D\u044B\u0439 \u043F\u0440\u0435\u0434\u043C\u0435\u0442 \u0438\u043B\u0438 \u043D\u0435 \u0435\u0434\u0430 \u2014 \u043D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 FOOD_JSON.",
  promptFoodRule7: "\u041D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u0448\u0443\u0442\u043E\u0447\u043D\u044B\u0435, \u0444\u0430\u043D\u0442\u0430\u0441\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0438\u043B\u0438 \u043D\u0435\u0440\u0435\u0430\u043B\u0438\u0441\u0442\u0438\u0447\u043D\u043E \u043E\u0433\u0440\u043E\u043C\u043D\u044B\u0435 \u0447\u0438\u0441\u043B\u0430 \u043A\u0430\u043B\u043E\u0440\u0438\u0439.",
  promptFoodTag: "\u0412 \u043A\u043E\u043D\u0446\u0435 \u043E\u0442\u0432\u0435\u0442\u0430 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0434\u043E\u0431\u0430\u0432\u044C \u0440\u043E\u0432\u043D\u043E \u043E\u0434\u0438\u043D \u0441\u043A\u0440\u044B\u0442\u044B\u0439 \u0442\u0435\u0433 \u0444\u043E\u0440\u043C\u0430\u0442\u0430",
  promptFoodName: "\u0411\u043B\u044E\u0434\u043E",
  promptFoodValues: "\u0433\u0434\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u044B \u043E\u0446\u0435\u043D\u043E\u0447\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u041A\u0411\u0416\u0423 \u0437\u0430 \u0432\u0441\u044E \u043F\u043E\u0440\u0446\u0438\u044E."
};
var uk = {
  appTitle: "BiteLens",
  today: "\u0421\u044C\u043E\u0433\u043E\u0434\u043D\u0456",
  myDiet: "\u041C\u0456\u0439 \u0440\u0430\u0446\u0456\u043E\u043D",
  goalLose: "\u0417\u043D\u0438\u0436\u0435\u043D\u043D\u044F \u0432\u0430\u0433\u0438",
  goalGain: "\u041D\u0430\u0431\u0456\u0440 \u043C\u0430\u0441\u0438",
  goalMaintain: "\u041F\u0456\u0434\u0442\u0440\u0438\u043C\u0430\u043D\u043D\u044F",
  bmi: "\u0406\u041C\u0422",
  bmiUnderweight: "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043D\u044F \u0432\u0430\u0433\u0430",
  bmiNormal: "\u041D\u043E\u0440\u043C\u0430",
  bmiOverweight: "\u041D\u0430\u0434\u043C\u0456\u0440\u043D\u0430 \u0432\u0430\u0433\u0430",
  rabbitHelper: "\u041F\u043E\u043C\u0456\u0447\u043D\u0438\u043A-\u043A\u0440\u043E\u043B\u0438\u043A",
  catHelper: "\u041F\u043E\u043C\u0456\u0447\u043D\u0438\u043A-\u0447\u043E\u0440\u043D\u0438\u0439 \u043A\u0456\u0442",
  changeTheme: "\u0417\u043C\u0456\u043D\u0438\u0442\u0438 \u0442\u0435\u043C\u0443",
  openProfile: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u043F\u0440\u043E\u0444\u0456\u043B\u044C",
  language: "\u041C\u043E\u0432\u0430",
  caloriesEatenToday: "\u0417\u2019\u0457\u0434\u0435\u043D\u043E \u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456",
  calories: "\u043A\u043A\u0430\u043B",
  protein: "\u0411\u0456\u043B\u043A\u0438",
  fat: "\u0416\u0438\u0440\u0438",
  carbs: "\u0412\u0443\u0433\u043B\u0435\u0432\u043E\u0434\u0438",
  proteinShort: "\u0411",
  fatShort: "\u0416",
  carbsShort: "\u0412",
  grams: "\u0433",
  undoMeal: "\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438 \xAB{name}\xBB",
  mealsEatenToday: "\u0417\u2019\u0457\u0434\u0435\u043D\u043E \u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456 ({count})",
  noMeals: "\u041F\u043E\u043A\u0438 \u043D\u0435\u043C\u0430\u0454 \u043F\u0440\u0438\u0439\u043E\u043C\u0456\u0432 \u0457\u0436\u0456",
  deleteMeal: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 {name}",
  aiAssistant: "\u0428\u0406-\u043F\u043E\u043C\u0456\u0447\u043D\u0438\u043A",
  nutritionChat: "\u0427\u0430\u0442 \u043F\u0440\u043E \u0445\u0430\u0440\u0447\u0443\u0432\u0430\u043D\u043D\u044F",
  clear: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u0438",
  readyToLogFood: "\u0413\u043E\u0442\u043E\u0432\u0438\u0439 \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u0438 \u0457\u0436\u0443",
  chatWelcome: "\u041D\u0430\u0434\u0456\u0448\u043B\u0438 \u0444\u043E\u0442\u043E \u0430\u0431\u043E \u043E\u043F\u0438\u0448\u0438 \u0441\u0442\u0440\u0430\u0432\u0443 \u0437\u0432\u0438\u0447\u0430\u0439\u043D\u0438\u043C \u0442\u0435\u043A\u0441\u0442\u043E\u043C.",
  attachedFoodThumbnail: "\u041C\u0456\u043D\u0456\u0430\u0442\u044E\u0440\u0430 \u043F\u0440\u0438\u043A\u0440\u0456\u043F\u043B\u0435\u043D\u043E\u0457 \u0441\u0442\u0440\u0430\u0432\u0438",
  analyzing: "\u0410\u043D\u0430\u043B\u0456\u0437\u0443\u044E",
  takeOrUploadFood: "\u0421\u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0443\u0432\u0430\u0442\u0438 / \u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0457\u0436\u0443",
  attachedFood: "\u041F\u0440\u0438\u043A\u0440\u0456\u043F\u043B\u0435\u043D\u0430 \u0441\u0442\u0440\u0430\u0432\u0430",
  photoAttached: "\u0424\u043E\u0442\u043E \u043F\u0440\u0438\u043A\u0440\u0456\u043F\u043B\u0435\u043D\u043E",
  photoPrompt: "\u041D\u0430\u043F\u0438\u0448\u0438 \u0437\u0430\u043F\u0438\u0442\u0430\u043D\u043D\u044F \u0430\u0431\u043E \u043D\u0430\u0442\u0438\u0441\u043D\u0438 \xAB\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438\xBB",
  removeAttachedPhoto: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043F\u0440\u0438\u043A\u0440\u0456\u043F\u043B\u0435\u043D\u0435 \u0444\u043E\u0442\u043E",
  messagePlaceholder: "\u041D\u0430\u043F\u0438\u0448\u0438, \u0449\u043E \u0437\u2019\u0457\u0432...",
  sendMessage: "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438 \u043F\u043E\u0432\u0456\u0434\u043E\u043C\u043B\u0435\u043D\u043D\u044F",
  imageQuestion: "\u041E\u0446\u0456\u043D\u0438 \u0446\u044E \u0441\u0442\u0440\u0430\u0432\u0443 \u0442\u0430 \u043F\u043E\u0440\u0430\u0445\u0443\u0439 \u041A\u0411\u0416\u0412.",
  imageMessageLabel: "[\u0424\u043E\u0442\u043E \u0441\u0442\u0440\u0430\u0432\u0438]",
  settings: "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
  profileAndApi: "\u041F\u0440\u043E\u0444\u0456\u043B\u044C \u0456 API",
  close: "\u0417\u0430\u043A\u0440\u0438\u0442\u0438",
  appTheme: "\u0422\u0435\u043C\u0430 \u0437\u0430\u0441\u0442\u043E\u0441\u0443\u043D\u043A\u0443",
  rabbit: "\u{1F430} \u041A\u0440\u043E\u043B\u0438\u043A",
  blackCat: "\u{1F408}\u200D\u2B1B \u0427\u043E\u0440\u043D\u0438\u0439 \u043A\u0456\u0442",
  gender: "\u0421\u0442\u0430\u0442\u044C",
  male: "\u0427\u043E\u043B\u043E\u0432\u0456\u0447\u0430",
  female: "\u0416\u0456\u043D\u043E\u0447\u0430",
  age: "\u0412\u0456\u043A",
  height: "\u0417\u0440\u0456\u0441\u0442",
  weight: "\u0412\u0430\u0433\u0430",
  years: "\u0440\u043E\u043A\u0456\u0432",
  centimeters: "\u0441\u043C",
  kilograms: "\u043A\u0433",
  activity: "\u0410\u043A\u0442\u0438\u0432\u043D\u0456\u0441\u0442\u044C",
  activitySedentary: "\u041C\u0456\u043D\u0456\u043C\u0430\u043B\u044C\u043D\u0430",
  activityLight: "\u041B\u0435\u0433\u043A\u0430",
  activityModerate: "\u0421\u0435\u0440\u0435\u0434\u043D\u044F",
  activityActive: "\u0412\u0438\u0441\u043E\u043A\u0430",
  activityVeryActive: "\u0414\u0443\u0436\u0435 \u0432\u0438\u0441\u043E\u043A\u0430",
  goal: "\u041C\u0435\u0442\u0430",
  goalOptionLose: "\u0421\u0445\u0443\u0434\u043D\u0435\u043D\u043D\u044F",
  goalOptionMaintain: "\u041F\u0456\u0434\u0442\u0440\u0438\u043C\u0430\u043D\u043D\u044F \u0432\u0430\u0433\u0438",
  goalOptionGain: "\u041D\u0430\u0431\u0456\u0440 \u043C\u0430\u0441\u0438",
  personalApiKey: "\u0412\u043B\u0430\u0441\u043D\u0438\u0439 API-\u043A\u043B\u044E\u0447 (\u043D\u0435\u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u043E)",
  defaultApiInfo: "\u0417\u0430 \u0437\u0430\u043C\u043E\u0432\u0447\u0443\u0432\u0430\u043D\u043D\u044F\u043C \u0432\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0454\u0442\u044C\u0441\u044F \u0432\u0431\u0443\u0434\u043E\u0432\u0430\u043D\u0438\u0439 \u0441\u0435\u0440\u0432\u0435\u0440 \u0437\u0430\u0441\u0442\u043E\u0441\u0443\u043D\u043A\u0443.",
  apiKeyPlaceholder: "\u0412\u0432\u0435\u0434\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0438\u0441\u0442\u0438\u0439 API-\u043A\u043B\u044E\u0447",
  apiKeyStorageInfo: "\u041A\u043B\u044E\u0447 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F \u043B\u0438\u0448\u0435 \u0432 localStorage \u0446\u044C\u043E\u0433\u043E \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430.",
  save: "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438",
  errorImageRead: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F",
  errorCanvasUnavailable: "\u0413\u0440\u0430\u0444\u0456\u0447\u043D\u0438\u0439 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0438\u0439",
  errorGeminiApi: "\u041F\u043E\u043C\u0438\u043B\u043A\u0430 API Gemini ({status}){details}",
  errorGeminiEmpty: "Gemini \u043D\u0435 \u043F\u043E\u0432\u0435\u0440\u043D\u0443\u0432 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u0443 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u044C",
  errorGeminiRequest: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0432\u0435\u0440\u043D\u0443\u0442\u0438\u0441\u044F \u0434\u043E Gemini",
  errorImageProcess: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043E\u0431\u0440\u043E\u0431\u0438\u0442\u0438 \u0444\u043E\u0442\u043E",
  errorServerKeyMissing: "\u0421\u0435\u0440\u0432\u0435\u0440\u043D\u0438\u0439 GEMINI_API_KEY \u043D\u0435 \u043D\u0430\u043B\u0430\u0448\u0442\u043E\u0432\u0430\u043D\u043E",
  errorServerRequest: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0432\u0438\u043A\u043E\u043D\u0430\u0442\u0438 \u0437\u0430\u043F\u0438\u0442 \u0434\u043E Gemini",
  errorInvalidRequestBody: "\u041D\u0435\u043A\u043E\u0440\u0435\u043A\u0442\u043D\u0438\u0439 \u0437\u0430\u043F\u0438\u0442",
  promptLanguage: "\u0412\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0439 \u0432\u0438\u043A\u043B\u044E\u0447\u043D\u043E \u0443\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u043E\u044E \u043C\u043E\u0432\u043E\u044E. \u0423\u0441\u0456 \u043D\u0430\u0437\u0432\u0438 \u0457\u0436\u0456, \u043E\u043F\u0438\u0441\u0438 \u0441\u0442\u0440\u0430\u0432 \u0456 \u043F\u043E\u0440\u0430\u0434\u0438 \u043C\u0430\u044E\u0442\u044C \u0431\u0443\u0442\u0438 \u043B\u0438\u0448\u0435 \u0443\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u043E\u044E.",
  promptRole: "\u0422\u0438 \u0434\u043E\u0431\u0440\u043E\u0437\u0438\u0447\u043B\u0438\u0432\u0438\u0439 \u0456 \u0436\u0432\u0430\u0432\u0438\u0439 \u0444\u0456\u0442\u043D\u0435\u0441-\u043D\u0430\u043F\u0430\u0440\u043D\u0438\u043A.",
  promptStyle: "\u0421\u043F\u0456\u043B\u043A\u0443\u0439\u0441\u044F \u043A\u043E\u0440\u043E\u0442\u043A\u043E, \u044F\u043A \u0434\u0440\u0443\u0433 \u0443 \u043C\u0435\u0441\u0435\u043D\u0434\u0436\u0435\u0440\u0456. \u041D\u0435 \u043F\u043E\u0432\u0447\u0430\u0439 \u0456 \u043D\u0435 \u043C\u043E\u0440\u0430\u043B\u0456\u0437\u0443\u0439. \u041F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0439 \u0456 \u0434\u0430\u0432\u0430\u0439 \u043F\u0440\u0430\u043A\u0442\u0438\u0447\u043D\u0456 \u043F\u043E\u0440\u0430\u0434\u0438.",
  promptProfile: "\u041F\u0440\u043E\u0444\u0456\u043B\u044C \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430:",
  promptGender: "\u0441\u0442\u0430\u0442\u044C",
  promptAge: "\u0432\u0456\u043A",
  promptHeight: "\u0437\u0440\u0456\u0441\u0442",
  promptWeight: "\u0432\u0430\u0433\u0430",
  promptActivity: "\u0430\u043A\u0442\u0438\u0432\u043D\u0456\u0441\u0442\u044C",
  promptGoal: "\u043C\u0435\u0442\u0430",
  promptEatenToday: "\u041A\u0411\u0416\u0412 \u0443\u0436\u0435 \u0441\u043F\u043E\u0436\u0438\u0442\u043E \u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456:",
  promptCalories: "\u043A\u0430\u043B\u043E\u0440\u0456\u0457",
  promptProtein: "\u0431\u0456\u043B\u043A\u0438",
  promptFat: "\u0436\u0438\u0440\u0438",
  promptCarbs: "\u0432\u0443\u0433\u043B\u0435\u0432\u043E\u0434\u0438",
  promptFoodRules: "\u042F\u043A\u0449\u043E \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0432 \u0444\u043E\u0442\u043E \u0430\u0431\u043E \u043E\u043F\u0438\u0441 \u0457\u0436\u0456 \u0439 \u043C\u043E\u0436\u043D\u0430 \u043E\u0446\u0456\u043D\u0438\u0442\u0438 \u0441\u0442\u0440\u0430\u0432\u0443:",
  promptFoodRule1: "\u0414\u043E\u0434\u0430\u0432\u0430\u0439 FOOD_JSON \u043B\u0438\u0448\u0435 \u044F\u043A\u0449\u043E \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447 \u0441\u043F\u0440\u0430\u0432\u0434\u0456 \u0437\u2019\u0457\u0432 \u0430\u0431\u043E \u0432\u0438\u043F\u0438\u0432 \u0437\u0432\u0438\u0447\u0430\u0439\u043D\u0443 \u0457\u0436\u0443 \u0447\u0438 \u043D\u0430\u043F\u0456\u0439 \u0430\u0431\u043E \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0432 \u0444\u043E\u0442\u043E \u0441\u043F\u0440\u0430\u0432\u0436\u043D\u044C\u043E\u0457 \u0457\u0436\u0456 \u0437 \u044F\u0432\u043D\u0438\u043C \u043D\u0430\u043C\u0456\u0440\u043E\u043C \u0434\u043E\u0434\u0430\u0442\u0438 \u0457\u0457 \u0434\u043E \u0434\u0435\u043D\u043D\u043E\u0433\u043E \u0440\u0430\u0446\u0456\u043E\u043D\u0443.",
  promptFoodRule2: "\u042F\u043A\u0449\u043E \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0432 \u0444\u043E\u0442\u043E \u0456\u0437 \u0437\u0430\u043F\u0438\u0442\u0430\u043D\u043D\u044F\u043C \u043D\u0430 \u043A\u0448\u0442\u0430\u043B\u0442 \xAB\u0447\u0438 \u043C\u043E\u0436\u043D\u0430 \u0446\u0435 \u0457\u0441\u0442\u0438?\xBB \u0430\u0431\u043E \xAB\u0441\u043A\u0456\u043B\u044C\u043A\u0438 \u0442\u0443\u0442 \u043A\u0430\u043B\u043E\u0440\u0456\u0439?\xBB \u0456 \u043D\u0435 \u043A\u0430\u0436\u0435, \u0449\u043E \u0432\u0436\u0435 \u0437\u2019\u0457\u0432 \u0441\u0442\u0440\u0430\u0432\u0443, \u0434\u0430\u0439 \u043E\u0446\u0456\u043D\u043A\u0443 \u0442\u0430 \u043F\u043E\u0440\u0430\u0434\u0443, \u0430\u043B\u0435 \u041D\u0415 \u0434\u043E\u0434\u0430\u0432\u0430\u0439 FOOD_JSON.",
  promptFoodRule3: "\u0414\u043E\u0434\u0430\u0432\u0430\u0439 FOOD_JSON \u0434\u043E \u0437\u0430\u043F\u0438\u0442\u0430\u043D\u043D\u044F \u043F\u0440\u043E \u0444\u043E\u0442\u043E \u043B\u0438\u0448\u0435 \u044F\u043A\u0449\u043E \u043F\u0456\u0434\u043F\u0438\u0441 \u044F\u0432\u043D\u043E \u0432\u043A\u0430\u0437\u0443\u0454, \u0449\u043E \u0441\u0442\u0440\u0430\u0432\u0443 \u0432\u0436\u0435 \u0437\u2019\u0457\u043B\u0438.",
  promptFoodRule4: "\u041D\u0456\u043A\u043E\u043B\u0438 \u043D\u0435 \u0434\u043E\u0434\u0430\u0432\u0430\u0439 FOOD_JSON \u0434\u043B\u044F \u0433\u0456\u043F\u043E\u0442\u0435\u0442\u0438\u0447\u043D\u0438\u0445 \u0437\u0430\u043F\u0438\u0442\u0430\u043D\u044C, \u0436\u0430\u0440\u0442\u0456\u0432 \u0430\u0431\u043E \u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0445 \u043F\u043E\u0440\u0430\u0434.",
  promptFoodRule5: "\u041D\u0435 \u0434\u043E\u0434\u0430\u0432\u0430\u0439 \u0437\u0430\u043F\u0438\u0441 \u0456\u0437 \u043D\u0443\u043B\u044C\u043E\u0432\u043E\u044E \u043A\u0430\u043B\u043E\u0440\u0456\u0439\u043D\u0456\u0441\u0442\u044E.",
  promptFoodRule6: "\u042F\u043A\u0449\u043E \u043D\u0430 \u0444\u043E\u0442\u043E \u0442\u0435\u0445\u043D\u0456\u043A\u0430, \u0442\u0430\u043D\u043A, \u043C\u0435\u043C, \u043D\u0435\u0457\u0441\u0442\u0456\u0432\u043D\u0438\u0439 \u043F\u0440\u0435\u0434\u043C\u0435\u0442 \u0430\u0431\u043E \u043D\u0435 \u0457\u0436\u0430 \u2014 \u043D\u0435 \u0434\u043E\u0434\u0430\u0432\u0430\u0439 FOOD_JSON.",
  promptFoodRule7: "\u041D\u0456\u043A\u043E\u043B\u0438 \u043D\u0435 \u0432\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0439 \u0436\u0430\u0440\u0442\u0456\u0432\u043B\u0438\u0432\u0456, \u0444\u0430\u043D\u0442\u0430\u0441\u0442\u0438\u0447\u043D\u0456 \u0447\u0438 \u043D\u0435\u0440\u0435\u0430\u043B\u0456\u0441\u0442\u0438\u0447\u043D\u043E \u0432\u0435\u043B\u0438\u043A\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F \u043A\u0430\u043B\u043E\u0440\u0456\u0439.",
  promptFoodTag: "\u041D\u0430\u043F\u0440\u0438\u043A\u0456\u043D\u0446\u0456 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0456 \u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u043E \u0434\u043E\u0434\u0430\u0439 \u0440\u0456\u0432\u043D\u043E \u043E\u0434\u0438\u043D \u043F\u0440\u0438\u0445\u043E\u0432\u0430\u043D\u0438\u0439 \u0442\u0435\u0433 \u0442\u0430\u043A\u043E\u0433\u043E \u0444\u043E\u0440\u043C\u0430\u0442\u0443",
  promptFoodName: "\u0421\u0442\u0440\u0430\u0432\u0430",
  promptFoodValues: "\u0434\u0435 \u0432\u043A\u0430\u0437\u0430\u043D\u0456 \u043F\u0440\u0438\u0431\u043B\u0438\u0437\u043D\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F \u041A\u0411\u0416\u0412 \u0434\u043B\u044F \u0432\u0441\u0456\u0454\u0457 \u043F\u043E\u0440\u0446\u0456\u0457."
};
var en = {
  appTitle: "BiteLens",
  today: "Today",
  myDiet: "My nutrition",
  goalLose: "Weight loss",
  goalGain: "Muscle gain",
  goalMaintain: "Maintenance",
  bmi: "BMI",
  bmiUnderweight: "Underweight",
  bmiNormal: "Normal",
  bmiOverweight: "Overweight",
  rabbitHelper: "Rabbit assistant",
  catHelper: "Black cat assistant",
  changeTheme: "Change theme",
  openProfile: "Open profile",
  language: "Language",
  caloriesEatenToday: "Eaten today",
  calories: "kcal",
  protein: "Protein",
  fat: "Fat",
  carbs: "Carbs",
  proteinShort: "P",
  fatShort: "F",
  carbsShort: "C",
  grams: "g",
  undoMeal: "Undo \u201C{name}\u201D",
  mealsEatenToday: "Eaten today ({count})",
  noMeals: "No meals yet",
  deleteMeal: "Delete {name}",
  aiAssistant: "AI assistant",
  nutritionChat: "Nutrition chat",
  clear: "Clear",
  readyToLogFood: "Ready to log your food",
  chatWelcome: "Send a photo or describe your meal in a message.",
  attachedFoodThumbnail: "Attached meal thumbnail",
  analyzing: "Analyzing",
  takeOrUploadFood: "Take a photo / Upload food",
  attachedFood: "Attached meal",
  photoAttached: "Photo attached",
  photoPrompt: "Ask a question or press Send",
  removeAttachedPhoto: "Remove attached photo",
  messagePlaceholder: "Describe what you ate...",
  sendMessage: "Send message",
  imageQuestion: "Estimate this meal and calculate its nutrition.",
  imageMessageLabel: "[Food photo]",
  settings: "Settings",
  profileAndApi: "Profile & API",
  close: "Close",
  appTheme: "App theme",
  rabbit: "\u{1F430} Rabbit",
  blackCat: "\u{1F408}\u200D\u2B1B Black cat",
  gender: "Gender",
  male: "Male",
  female: "Female",
  age: "Age",
  height: "Height",
  weight: "Weight",
  years: "years",
  centimeters: "cm",
  kilograms: "kg",
  activity: "Activity",
  activitySedentary: "Very low",
  activityLight: "Light",
  activityModerate: "Moderate",
  activityActive: "High",
  activityVeryActive: "Very high",
  goal: "Goal",
  goalOptionLose: "Lose weight",
  goalOptionMaintain: "Maintain weight",
  goalOptionGain: "Gain muscle",
  personalApiKey: "Personal API key (optional)",
  defaultApiInfo: "The app\u2019s built-in server is used by default.",
  apiKeyPlaceholder: "Enter your personal API key",
  apiKeyStorageInfo: "The key is stored only in this browser\u2019s localStorage.",
  save: "Save",
  errorImageRead: "Could not read the image",
  errorCanvasUnavailable: "Graphics context is unavailable",
  errorGeminiApi: "Gemini API error ({status}){details}",
  errorGeminiEmpty: "Gemini returned no text response",
  errorGeminiRequest: "Could not contact Gemini",
  errorImageProcess: "Could not process the photo",
  errorServerKeyMissing: "Server GEMINI_API_KEY is not configured",
  errorServerRequest: "Could not complete the Gemini request",
  errorInvalidRequestBody: "Invalid request",
  promptLanguage: "Respond strictly in English. All food names, meal descriptions, and tips must be in English only.",
  promptRole: "You are a friendly, upbeat fitness buddy.",
  promptStyle: "Keep replies short and conversational. Do not lecture or moralize. Be supportive and practical.",
  promptProfile: "User profile:",
  promptGender: "gender",
  promptAge: "age",
  promptHeight: "height",
  promptWeight: "weight",
  promptActivity: "activity",
  promptGoal: "goal",
  promptEatenToday: "Nutrition consumed today:",
  promptCalories: "calories",
  promptProtein: "protein",
  promptFat: "fat",
  promptCarbs: "carbs",
  promptFoodRules: "If the user sent a photo or description of food and the meal can be estimated:",
  promptFoodRule1: "Add FOOD_JSON only if the user actually ate or drank ordinary human food or a beverage, or sent a real food photo with clear intent to add it to the daily log.",
  promptFoodRule2: "If the user sent a photo asking something like \u201Ccan I eat this?\u201D or \u201Chow many calories are here?\u201D and does not say they already ate it, provide an assessment and advice, but do NOT add FOOD_JSON.",
  promptFoodRule3: "For a photo question, add FOOD_JSON only if the caption clearly says the food was already eaten.",
  promptFoodRule4: "Never add FOOD_JSON for hypothetical questions, jokes, or general advice.",
  promptFoodRule5: "Do not add an entry with zero calories.",
  promptFoodRule6: "If the photo shows technology, a tank, a meme, an inedible object, or anything that is not food, do not add FOOD_JSON.",
  promptFoodRule7: "Never use joking, fantastical, or unrealistically large calorie values.",
  promptFoodTag: "At the end of the response, include exactly one hidden tag in this format",
  promptFoodName: "Meal",
  promptFoodValues: "with estimated nutrition values for the entire serving."
};
var supportedLanguages = ["ru", "uk", "en"];
function isLanguage(value) {
  return supportedLanguages.some((language) => language === value);
}
__name(isLanguage, "isLanguage");
var translations = { ru, uk, en };

// api/chat.ts
var corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}
__name(onRequestOptions, "onRequestOptions");
async function onRequestPost(context2) {
  let language = "ru";
  try {
    const body = await context2.request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return new Response(
        JSON.stringify({ error: translations[language].errorInvalidRequestBody }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json"
          }
        }
      );
    }
    const { language: requestedLanguage, ...geminiPayload } = body;
    if (typeof requestedLanguage === "string" && isLanguage(requestedLanguage)) {
      language = requestedLanguage;
    }
    const apiKey = context2.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: translations[language].errorServerKeyMissing }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json"
          }
        }
      );
    }
    const currentInstruction = geminiPayload.systemInstruction;
    const instruction = currentInstruction && typeof currentInstruction === "object" && !Array.isArray(currentInstruction) ? currentInstruction.parts : void 0;
    const existingParts = Array.isArray(instruction) ? instruction : [];
    const localizedPayload = {
      ...geminiPayload,
      systemInstruction: {
        parts: [
          ...existingParts,
          { text: translations[language].promptLanguage }
        ]
      }
    };
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(localizedPayload)
      }
    );
    const data = await response.text();
    return new Response(data, {
      status: response.status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      }
    });
  } catch (error3) {
    return new Response(
      JSON.stringify({
        error: error3 instanceof Error ? `${translations[language].errorServerRequest}: ${error3.message}` : translations[language].errorServerRequest
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      }
    );
  }
}
__name(onRequestPost, "onRequestPost");

// ../.wrangler/tmp/pages-1aQqJp/functionsRoutes-0.19530087880726188.mjs
var routes = [
  {
    routePath: "/api/chat",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions]
  },
  {
    routePath: "/api/chat",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  }
];

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/path-to-regexp/dist.es2015/index.js
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count3 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count3--;
          if (count3 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count3++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count3)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/pages-template-worker.ts
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
export {
  pages_template_worker_default as default
};
