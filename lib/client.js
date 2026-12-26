window.__ModuleLoader__.load({
	id: "@lincenying/dsh-client-ui-settings-rules",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let zod = require("zod");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		function requireFirst(ids) {
			let last;
			for (const id of ids) {
				try {
					return require(id);
				} catch (error) {
					last = error;
				}
			}
			throw last ?? new Error("client module is unavailable: " + ids.join(", "));
		}
		function loadCreateSnapshotStore() {
			const ids = [
				"@deepseek-ai/dsh-client-store",
				"@deepseek-ai/dsh-client-runtime/client",
				"@deepseek-ai/dsh-client-runtime"
			];
			let last;
			for (const id of ids) {
				try {
					const mod = require(id);
					if (typeof mod.createSnapshotStore === "function") return mod.createSnapshotStore;
				} catch (error) {
					last = error;
				}
			}
			throw last ?? new Error("createSnapshotStore is unavailable");
		}
		function attachLegacySchemas(remote) {
			const descriptors = remote.descriptors ?? [];
			for (const descriptor of descriptors) {
				attachCodecSchema(descriptor.result);
				for (const parameter of descriptor.parameters ?? []) {
					attachCodecSchema(parameter.codec);
					if (parameter.strictCodec !== void 0) attachCodecSchema(parameter.strictCodec);
				}
			}
			return remote;
		}
		function attachCodecSchema(codec) {
			if (codec === void 0 || codec === null) return;
			if (codec.schema !== void 0 && typeof codec.schema.parse === "function") return;
			if (typeof codec.create === "function") codec.schema = codec.create();
		}
		function isRemoteResult(result) {
			if (result === null || typeof result !== "object") return false;
			if (result.ok === true) return Object.prototype.hasOwnProperty.call(result, "value");
			if (result.ok === false) return result.error !== void 0 && result.error !== null;
			return false;
		}
		function wrapProjectRulesRemote(remote) {
			const wrap = (method) => async (...args) => {
				try {
					const result = await remote[method](...args);
					if (isRemoteResult(result)) return result;
					return {
						ok: true,
						value: result
					};
				} catch (error) {
					const code = error !== null && typeof error === "object" && "code" in error ? String(error.code) : "error";
					const message = error instanceof Error ? error.message : String(error);
					return {
						ok: false,
						error: {
							code,
							message
						}
					};
				}
			};
			return {
				list: wrap("list"),
				read: wrap("read"),
				write: wrap("write"),
				delete: wrap("delete")
			};
		}
		function readWorkspaceRoot(sessions) {
			if (sessions === void 0 || sessions === null || sessions.byId === void 0) return void 0;
			const rows = Object.values(sessions.byId);
			const retained = rows.find((session) => session !== void 0 && session.retainedBy !== void 0 && (session.retainedBy.mainView ?? 0) > 0);
			if (retained !== void 0) return retained.cwd;
			if (sessions.current !== void 0 && sessions.current !== null) {
				const current = sessions.byId[sessions.current];
				if (current !== void 0) return current.cwd;
			}
			return void 0;
		}
		let _deepseek_ai_dsh_client_ui_primitives = requireFirst([
			"@deepseek-ai/dsh-client-ui-primitives",
			"@deepseek-ai/dsh-client-ui-primitives/client"
		]);
		if (_deepseek_ai_dsh_client_ui_primitives.Button === void 0) {
			_deepseek_ai_dsh_client_ui_primitives = requireFirst([
				"@deepseek-ai/dsh-client-ui-primitives/client",
				"@deepseek-ai/dsh-client-ui-primitives"
			]);
		}
		const createSnapshotStore = loadCreateSnapshotStore();
		//#region ../../typert/protocol/src/remote-info.ts
		/**
		* Retain one generated definition per endpoint without constructing parsers or projections.
		* The class instance builds its shared descriptor/method index on first access;
		* input schemas and JSON Schema projections are cached only when requested.
		* @param spec - compiler-produced method facts and Zod factories.
		* @param zod - the generated artifact's Zod runtime for named-input parsers.
		* @returns a lazy, mountable info instance with no registration or transport effects.
		*/
		function createTypertRemoteInfo(spec, zod) {
			return new RemoteInfo(spec, zod);
		}
		var RemoteInfo = class {
			spec;
			zod;
			index;
			constructor(spec, zod) {
				this.spec = spec;
				this.zod = zod;
			}
			get package() {
				return this.spec.package;
			}
			get descriptors() {
				return this.resolve().descriptors;
			}
			get methods() {
				return this.resolve().methods;
			}
			resolve() {
				if (this.index !== void 0) return this.index;
				const zod = this.zod;
				const descriptors = [];
				const methods = Object.create(null);
				for (const [endpoint, definition] of Object.entries(this.spec.methods)) {
					const separator = endpoint.indexOf("/");
					const namespace = endpoint.slice(0, separator);
					const method = endpoint.slice(separator + 1);
					const parameters = definition.parameters.map((parameter) => ({
						...parameter,
						wire: parameter.wire ?? parameter.name
					}));
					const descriptor = {
						...definition,
						id: `${this.spec.package}#${endpoint}`,
						namespace,
						method,
						parameters,
						result: definition.result.description === void 0 ? definition.result : new ResultValue(definition.result)
					};
					if (definition.invocation.kind === "direct") {
						const inputs = [];
						methods[endpoint] = Object.assign(descriptor, {
							input(options) {
								const strict = options?.strict === true;
								return inputs[strict ? 1 : 0] ??= new NamedInput(parameters, strict, zod);
							},
							invoke(remote, input, signal) {
								const named = input;
								const values = parameters.map((parameter) => named[parameter.wire]);
								if (definition.cancellation !== void 0) values.push(signal);
								const receiver = Reflect.get(remote, namespace);
								return Reflect.get(receiver, method).apply(receiver, values);
							}
						});
					}
					descriptors.push(descriptor);
				}
				return this.index = {
					descriptors,
					methods
				};
			}
		};
		function optional(parameter) {
			return parameter.source === "json" && parameter.acceptsUndefined === true;
		}
		var NamedInput = class {
			parameters;
			strict;
			zod;
			schema;
			projection;
			constructor(parameters, strict, zod) {
				this.parameters = parameters;
				this.strict = strict;
				this.zod = zod;
			}
			codec(parameter) {
				return this.strict ? parameter.strictCodec : parameter.codec;
			}
			create = () => this.schema ??= this.zod.strictObject(Object.fromEntries(this.parameters.map((parameter) => {
				const value = this.codec(parameter).create();
				return [parameter.wire, optional(parameter) ? value.optional() : value.nonoptional()];
			})));
			get jsonSchema() {
				return this.project().jsonSchema;
			}
			get jsonSchemaError() {
				return this.project().jsonSchemaError;
			}
			project() {
				if (this.projection !== void 0) return this.projection;
				const unavailable = this.parameters.find((parameter) => this.codec(parameter).jsonSchema === void 0);
				if (unavailable !== void 0) return this.projection = { jsonSchemaError: this.codec(unavailable).jsonSchemaError ?? `No JSON Schema for parameter ${unavailable.wire}` };
				return this.projection = { jsonSchema: {
					type: "object",
					properties: Object.fromEntries(this.parameters.map((parameter) => [parameter.wire, {
						...this.codec(parameter).jsonSchema,
						...parameter.description === void 0 ? {} : { description: parameter.description }
					}])),
					required: this.parameters.filter((parameter) => !optional(parameter)).map((parameter) => parameter.wire),
					additionalProperties: false
				} };
			}
		};
		var ResultValue = class {
			spec;
			projection;
			constructor(spec) {
				this.spec = spec;
			}
			get mode() {
				return this.spec.mode;
			}
			get typeSymbol() {
				return this.spec.typeSymbol;
			}
			get create() {
				return this.spec.create;
			}
			get decode() {
				return this.spec.decode;
			}
			get encode() {
				return this.spec.encode;
			}
			get description() {
				return this.spec.description;
			}
			get jsonSchemaError() {
				return this.spec.jsonSchemaError;
			}
			get jsonSchema() {
				if (this.projection === void 0) {
					const schema = this.spec.jsonSchema;
					this.projection = { value: schema === void 0 ? void 0 : {
						...schema,
						description: this.spec.description
					} };
				}
				return this.projection.value;
			}
		};
		//#endregion
		//#region ../../skill/always-apply/lib/typert.remote-client.js
		let _firefly0621_dsh_always_apply_projectRules_delete_parameter_0$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_delete_parameter_0$schema = () => _firefly0621_dsh_always_apply_projectRules_delete_parameter_0$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_delete_parameter_1$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_delete_parameter_1$schema = () => _firefly0621_dsh_always_apply_projectRules_delete_parameter_1$schema$value ??= zod.z.string();
		let _firefly0621_dsh_always_apply_projectRules_delete_result$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_delete_result$schema = () => _firefly0621_dsh_always_apply_projectRules_delete_result$schema$value ??= zod.z.object({ "ok": zod.z.literal(true) });
		let _firefly0621_dsh_always_apply_projectRules_list_parameter_0$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_list_parameter_0$schema = () => _firefly0621_dsh_always_apply_projectRules_list_parameter_0$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_list_result$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_list_result$schema = () => _firefly0621_dsh_always_apply_projectRules_list_result$schema$value ??= zod.z.array(zod.z.object({
			"id": zod.z.string().readonly(),
			"applyType": zod.z.union([
				zod.z.literal("always"),
				zod.z.literal("specific"),
				zod.z.literal("inactive")
			]).readonly(),
			"description": zod.z.string().readonly(),
			"globs": zod.z.array(zod.z.string()).readonly()
		}));
		let _firefly0621_dsh_always_apply_projectRules_read_parameter_0$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_read_parameter_0$schema = () => _firefly0621_dsh_always_apply_projectRules_read_parameter_0$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_read_parameter_1$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_read_parameter_1$schema = () => _firefly0621_dsh_always_apply_projectRules_read_parameter_1$schema$value ??= zod.z.string();
		let _firefly0621_dsh_always_apply_projectRules_read_result$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_read_result$schema = () => _firefly0621_dsh_always_apply_projectRules_read_result$schema$value ??= zod.z.object({
			"body": zod.z.string().readonly(),
			"id": zod.z.string().readonly(),
			"applyType": zod.z.union([
				zod.z.literal("always"),
				zod.z.literal("specific"),
				zod.z.literal("inactive")
			]).readonly(),
			"description": zod.z.string().readonly(),
			"globs": zod.z.array(zod.z.string()).readonly()
		});
		let _firefly0621_dsh_always_apply_projectRules_write_parameter_0$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_write_parameter_0$schema = () => _firefly0621_dsh_always_apply_projectRules_write_parameter_0$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_write_parameter_1$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_write_parameter_1$schema = () => _firefly0621_dsh_always_apply_projectRules_write_parameter_1$schema$value ??= zod.z.object({
			"id": zod.z.string().readonly().describe("Target id (posix path under rules root without `.mdc`)."),
			"previousId": zod.z.string().readonly().optional().describe("When set and different from `id`, rename the file after writing."),
			"applyType": zod.z.union([zod.z.literal("always"), zod.z.literal("specific")]).readonly(),
			"description": zod.z.string().readonly(),
			"globs": zod.z.array(zod.z.string()).readonly(),
			"body": zod.z.string().readonly()
		});
		let _firefly0621_dsh_always_apply_projectRules_write_result$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_write_result$schema = () => _firefly0621_dsh_always_apply_projectRules_write_result$schema$value ??= zod.z.object({
			"body": zod.z.string().readonly(),
			"id": zod.z.string().readonly(),
			"applyType": zod.z.union([
				zod.z.literal("always"),
				zod.z.literal("specific"),
				zod.z.literal("inactive")
			]).readonly(),
			"description": zod.z.string().readonly(),
			"globs": zod.z.array(zod.z.string()).readonly()
		});
		let _firefly0621_dsh_always_apply_projectRules_delete_parameter_0_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_delete_parameter_0_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_delete_parameter_0_strict$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_delete_parameter_1_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_delete_parameter_1_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_delete_parameter_1_strict$schema$value ??= zod.z.string();
		let _firefly0621_dsh_always_apply_projectRules_list_parameter_0_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_list_parameter_0_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_list_parameter_0_strict$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_read_parameter_0_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_read_parameter_0_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_read_parameter_0_strict$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_read_parameter_1_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_read_parameter_1_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_read_parameter_1_strict$schema$value ??= zod.z.string();
		let _firefly0621_dsh_always_apply_projectRules_write_parameter_0_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_write_parameter_0_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_write_parameter_0_strict$schema$value ??= zod.z.union([zod.z.undefined(), zod.z.string()]);
		let _firefly0621_dsh_always_apply_projectRules_write_parameter_1_strict$schema$value;
		const _firefly0621_dsh_always_apply_projectRules_write_parameter_1_strict$schema = () => _firefly0621_dsh_always_apply_projectRules_write_parameter_1_strict$schema$value ??= zod.z.strictObject({
			"id": zod.z.string().readonly().describe("Target id (posix path under rules root without `.mdc`)."),
			"previousId": zod.z.string().readonly().optional().describe("When set and different from `id`, rename the file after writing."),
			"applyType": zod.z.union([zod.z.literal("always"), zod.z.literal("specific")]).readonly(),
			"description": zod.z.string().readonly(),
			"globs": zod.z.array(zod.z.string()).readonly(),
			"body": zod.z.string().readonly()
		});
		const TYPERT_REMOTE = attachLegacySchemas(createTypertRemoteInfo({
			package: "@lincenying/dsh-always-apply",
			methods: {
				"projectRules/delete": {
					service: "projectRules",
					description: "Delete one rule file.",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workspaceRoot",
						description: "absolute workspace root, or undefined to use default.",
						source: "json",
						acceptsUndefined: true,
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/delete:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_delete_parameter_0$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/delete:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_delete_parameter_0_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}, {
						name: "id",
						description: "rule id.",
						source: "json",
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/delete:id",
							create: _firefly0621_dsh_always_apply_projectRules_delete_parameter_1$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/delete:id",
							create: _firefly0621_dsh_always_apply_projectRules_delete_parameter_1_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}],
					result: {
						mode: "strict",
						typeSymbol: "@lincenying/dsh-always-apply#projectRules/delete:result",
						create: _firefly0621_dsh_always_apply_projectRules_delete_result$schema,
						description: "`{ ok: true }` when removed.",
						jsonSchema: {
							"type": "object",
							"properties": { "ok": {
								"type": "boolean",
								"const": true
							} },
							"required": ["ok"],
							"additionalProperties": true
						}
					},
					sourceLocation: {
						"file": "packages/skill/always-apply/src/remote.ts",
						"line": 145,
						"column": 9
					}
				},
				"projectRules/list": {
					service: "projectRules",
					description: "List every valid rule under the workspace rules root.",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workspaceRoot",
						description: "absolute workspace root (session cwd), or undefined to use default.",
						source: "json",
						acceptsUndefined: true,
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/list:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_list_parameter_0$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/list:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_list_parameter_0_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}],
					result: {
						mode: "strict",
						typeSymbol: "@lincenying/dsh-always-apply#projectRules/list:result",
						create: _firefly0621_dsh_always_apply_projectRules_list_result$schema,
						description: "list rows sorted by id.",
						jsonSchema: {
							"type": "array",
							"items": {
								"type": "object",
								"properties": {
									"id": { "type": "string" },
									"applyType": {
										"type": "string",
										"enum": [
											"always",
											"specific",
											"inactive"
										]
									},
									"description": { "type": "string" },
									"globs": {
										"type": "array",
										"items": { "type": "string" }
									}
								},
								"required": [
									"id",
									"applyType",
									"description",
									"globs"
								],
								"additionalProperties": true
							}
						}
					},
					sourceLocation: {
						"file": "packages/skill/always-apply/src/remote.ts",
						"line": 71,
						"column": 9
					}
				},
				"projectRules/read": {
					service: "projectRules",
					description: "Read one rule by id.",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workspaceRoot",
						description: "absolute workspace root, or undefined to use default.",
						source: "json",
						acceptsUndefined: true,
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/read:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_read_parameter_0$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/read:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_read_parameter_0_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}, {
						name: "id",
						description: "rule id.",
						source: "json",
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/read:id",
							create: _firefly0621_dsh_always_apply_projectRules_read_parameter_1$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/read:id",
							create: _firefly0621_dsh_always_apply_projectRules_read_parameter_1_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}],
					result: {
						mode: "strict",
						typeSymbol: "@lincenying/dsh-always-apply/types#RuleDetail",
						create: _firefly0621_dsh_always_apply_projectRules_read_result$schema,
						description: "full detail.",
						jsonSchema: {
							"type": "object",
							"properties": {
								"body": { "type": "string" },
								"id": { "type": "string" },
								"applyType": {
									"type": "string",
									"enum": [
										"always",
										"specific",
										"inactive"
									]
								},
								"description": { "type": "string" },
								"globs": {
									"type": "array",
									"items": { "type": "string" }
								}
							},
							"required": [
								"body",
								"id",
								"applyType",
								"description",
								"globs"
							],
							"additionalProperties": true
						}
					},
					sourceLocation: {
						"file": "packages/skill/always-apply/src/remote.ts",
						"line": 83,
						"column": 9
					}
				},
				"projectRules/write": {
					service: "projectRules",
					description: "Create or update a rule file; optionally rename when `previousId` differs.",
					invocation: { kind: "direct" },
					parameters: [{
						name: "workspaceRoot",
						description: "absolute workspace root, or undefined to use default.",
						source: "json",
						acceptsUndefined: true,
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/write:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_write_parameter_0$schema,
							jsonSchema: { "type": "string" }
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply#projectRules/write:workspaceRoot",
							create: _firefly0621_dsh_always_apply_projectRules_write_parameter_0_strict$schema,
							jsonSchema: { "type": "string" }
						}
					}, {
						name: "input",
						description: "write payload.",
						source: "json",
						codec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply/types#RuleWriteInput",
							create: _firefly0621_dsh_always_apply_projectRules_write_parameter_1$schema,
							jsonSchema: {
								"type": "object",
								"properties": {
									"id": {
										"type": "string",
										"description": "Target id (posix path under rules root without `.mdc`)."
									},
									"previousId": {
										"type": "string",
										"description": "When set and different from `id`, rename the file after writing."
									},
									"applyType": {
										"type": "string",
										"enum": ["always", "specific"]
									},
									"description": { "type": "string" },
									"globs": {
										"type": "array",
										"items": { "type": "string" }
									},
									"body": { "type": "string" }
								},
								"required": [
									"id",
									"applyType",
									"description",
									"globs",
									"body"
								],
								"additionalProperties": true
							}
						},
						strictCodec: {
							mode: "strict",
							typeSymbol: "@lincenying/dsh-always-apply/types#RuleWriteInput",
							create: _firefly0621_dsh_always_apply_projectRules_write_parameter_1_strict$schema,
							jsonSchema: {
								"type": "object",
								"properties": {
									"id": {
										"type": "string",
										"description": "Target id (posix path under rules root without `.mdc`)."
									},
									"previousId": {
										"type": "string",
										"description": "When set and different from `id`, rename the file after writing."
									},
									"applyType": {
										"type": "string",
										"enum": ["always", "specific"]
									},
									"description": { "type": "string" },
									"globs": {
										"type": "array",
										"items": { "type": "string" }
									},
									"body": { "type": "string" }
								},
								"required": [
									"id",
									"applyType",
									"description",
									"globs",
									"body"
								],
								"additionalProperties": false
							}
						}
					}],
					result: {
						mode: "strict",
						typeSymbol: "@lincenying/dsh-always-apply/types#RuleDetail",
						create: _firefly0621_dsh_always_apply_projectRules_write_result$schema,
						description: "the stored detail.",
						jsonSchema: {
							"type": "object",
							"properties": {
								"body": { "type": "string" },
								"id": { "type": "string" },
								"applyType": {
									"type": "string",
									"enum": [
										"always",
										"specific",
										"inactive"
									]
								},
								"description": { "type": "string" },
								"globs": {
									"type": "array",
									"items": { "type": "string" }
								}
							},
							"required": [
								"body",
								"id",
								"applyType",
								"description",
								"globs"
							],
							"additionalProperties": true
						}
					},
					sourceLocation: {
						"file": "packages/skill/always-apply/src/remote.ts",
						"line": 95,
						"column": 9
					}
				}
			}
		}, zod.z));
		//#endregion
		//#region lib/types/client/mdc-parse.js
		/**
		* Classify a rule from normalized frontmatter fields.
		* @param input - normalized frontmatter fields.
		* @returns the apply type.
		*/
		function classifyApplyType(input) {
			if (input.alwaysApply === true) return "always";
			if ((input.globs?.length ?? 0) > 0) return "specific";
			return "inactive";
		}
		/**
		* Normalize YAML `globs` (string, comma-separated string, or string array) to a clean list.
		* @param value - raw frontmatter globs value.
		* @returns trimmed non-empty glob patterns in order.
		*/
		function normalizeGlobs(value) {
			if (value === void 0 || value === null) return [];
			if (typeof value === "string") return value.split(",").map((part) => part.trim()).filter((part) => part.length > 0);
			if (Array.isArray(value)) {
				const out = [];
				for (const entry of value) {
					if (typeof entry !== "string") throw new TypeError("frontmatter field \"globs\" entries must be strings");
					const trimmed = entry.trim();
					if (trimmed.length > 0) out.push(trimmed);
				}
				return out;
			}
			throw new TypeError("frontmatter field \"globs\" must be a string or string array");
		}
		function hasPromptVariableSyntax(text) {
			for (let open = text.indexOf("{{"); open >= 0; open = text.indexOf("{{", open + 2)) if (text.indexOf("}}", open + 2) >= 0) return true;
			return false;
		}
		function frontmatterBoolean(data, key) {
			if (!(key in data)) return void 0;
			const value = data[key];
			if (typeof value === "boolean") return value;
			if (typeof value === "string") switch (value.trim().toLowerCase()) {
				case "true":
				case "yes":
				case "on": return true;
				case "false":
				case "no":
				case "off": return false;
			}
			throw new TypeError(`frontmatter field "${key}" must be a boolean`);
		}
		function parseScalar(value) {
			const trimmed = value.trim();
			if (trimmed.length === 0) return "";
			if (trimmed.startsWith("\"") && trimmed.endsWith("\"") || trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1);
			switch (trimmed) {
				case "true": return true;
				case "false": return false;
				case "null": return null;
				default: return trimmed;
			}
		}
		/** Parse a simple YAML mapping used by Cursor `.mdc` frontmatter. */
		function parseFrontmatterYaml(text) {
			const lines = text.replace(/\r\n/g, "\n").split("\n");
			const mapping = {};
			for (let index = 0; index < lines.length; index += 1) {
				const line = lines[index] ?? "";
				const trimmed = line.trim();
				if (trimmed.length === 0 || trimmed.startsWith("#")) continue;
				const match = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
				if (match === null) throw new Error(`mdc rule frontmatter is invalid YAML: unexpected line ${JSON.stringify(line)}`);
				const key = match[1];
				if (key === void 0) continue;
				const rest = match[2] ?? "";
				if (rest.trim().length === 0) {
					const items = [];
					while (index + 1 < lines.length) {
						const next = lines[index + 1] ?? "";
						const itemMatch = /^\s+-\s+(.+)$/.exec(next);
						if (itemMatch === null) break;
						const item = parseScalar(itemMatch[1] ?? "");
						if (typeof item !== "string") throw new TypeError("frontmatter field \"globs\" entries must be strings");
						items.push(item);
						index += 1;
					}
					mapping[key] = items;
					continue;
				}
				mapping[key] = parseScalar(rest);
			}
			return mapping;
		}
		/**
		* Parse a leading `---` YAML frontmatter block and markdown body from an `.mdc` file.
		* @param raw - complete file text.
		* @returns classified document fields.
		*/
		function parseMdcDocument(raw) {
			const normalized = raw.replace(/^\uFEFF/, "");
			if (!normalized.startsWith("---")) throw new Error("mdc rule requires YAML frontmatter delimited by ---");
			const afterOpen = normalized.slice(3);
			const newline = afterOpen.match(/^\r?\n/);
			if (newline === null) throw new Error("mdc rule frontmatter opening --- must end a line");
			const rest = afterOpen.slice(newline[0].length);
			const closeMatch = rest.match(/\r?\n---[ \t]*(?:\r?\n|$)/);
			if (closeMatch === null || closeMatch.index === void 0) throw new Error("mdc rule frontmatter is missing the closing ---");
			const yamlText = rest.slice(0, closeMatch.index);
			const body = rest.slice(closeMatch.index + closeMatch[0].length);
			let data;
			try {
				data = parseFrontmatterYaml(yamlText);
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				throw new Error(`mdc rule frontmatter is invalid YAML: ${message}`);
			}
			if (data === null || data === void 0) data = {};
			if (typeof data !== "object" || Array.isArray(data)) throw new Error("mdc rule frontmatter must be a YAML mapping");
			const record = data;
			const alwaysApply = frontmatterBoolean(record, "alwaysApply") ?? false;
			if (record.description !== void 0 && typeof record.description !== "string") throw new TypeError("frontmatter field \"description\" must be a string");
			const description = typeof record.description === "string" ? record.description : "";
			const globs = normalizeGlobs(record.globs);
			if (hasPromptVariableSyntax(body)) throw new Error("mdc rule body contains {{...}} prompt-variable syntax the system prompt cannot carry");
			const applyType = classifyApplyType({
				alwaysApply,
				description,
				globs
			});
			return {
				applyType,
				description: description.trim(),
				globs,
				alwaysApply: applyType === "always",
				body
			};
		}
		/**
		* Serialize an editor document to `.mdc` text using the Settings write-back shapes.
		* @param doc - apply type, fields, and body.
		* @returns file text with YAML frontmatter and body.
		*/
		function serializeMdcDocument(doc) {
			const lines = [];
			switch (doc.applyType) {
				case "always":
					lines.push("alwaysApply: true");
					if (doc.description.trim().length > 0) lines.push(`description: ${JSON.stringify(doc.description.trim())}`);
					break;
				case "specific":
					lines.push("alwaysApply: false");
					if (doc.description.trim().length > 0) lines.push(`description: ${JSON.stringify(doc.description.trim())}`);
					if (doc.globs.length === 1) lines.push(`globs: ${JSON.stringify(doc.globs[0])}`);
					else {
						lines.push("globs:");
						for (const glob of doc.globs) lines.push(`  - ${JSON.stringify(glob)}`);
					}
					break;
				default: return doc.applyType;
			}
			const body = doc.body.endsWith("\n") || doc.body.length === 0 ? doc.body : `${doc.body}\n`;
			return `---\n${lines.join("\n")}\n---\n${body.startsWith("\n") ? body : `\n${body}`}`;
		}
		//#endregion
		//#region lib/types/client/mdc-controls.js
		/**
		* Keep Settings apply-mode controls in sync with `.mdc` frontmatter text.
		* @module @lincenying/dsh-client-ui-settings-rules
		*/
		/** Apply modes offered in the Settings editor. */
		const APPLY_TYPES = ["always", "specific"];
		/**
		* Map a classified apply type to the Settings write-back subset.
		* Inactive rules default to Always when persisted from Settings.
		* @param applyType - classified apply mode from parsed frontmatter.
		* @returns Settings write-back apply mode.
		*/
		function toSettingsApplyType(applyType) {
			return applyType === "inactive" ? "always" : applyType;
		}
		/**
		* Serialize a rule detail to full `.mdc` text for the Settings editor.
		* @param detail - rule returned by `projectRules.read`.
		* @returns complete file text.
		*/
		function detailToMdcContent(detail) {
			if (detail.applyType !== "inactive") return serializeMdcDocument({
				applyType: detail.applyType,
				description: detail.description,
				globs: detail.globs,
				body: detail.body
			});
			const lines = ["alwaysApply: false"];
			if (detail.description.trim().length > 0) lines.push(`description: ${JSON.stringify(detail.description.trim())}`);
			const body = detail.body.endsWith("\n") || detail.body.length === 0 ? detail.body : `${detail.body}\n`;
			return `---\n${lines.join("\n")}\n---\n${body.startsWith("\n") ? body : `\n${body}`}`;
		}
		/**
		* Read apply type from full `.mdc` text when parseable.
		* @param content - complete file text.
		* @returns apply type, or `null` when the document cannot be parsed.
		*/
		function readApplyType(content) {
			try {
				return parseMdcDocument(content).applyType;
			} catch {
				return null;
			}
		}
		/**
		* Read apply type + globs from full `.mdc` text; returns defaults when parse fails.
		* @param content - complete file text.
		* @returns apply type and newline-joined globs.
		*/
		function readApplyControls(content) {
			const applyType = readApplyType(content) ?? "always";
			try {
				return {
					applyType,
					globsText: parseMdcDocument(content).globs.join("\n")
				};
			} catch {
				return {
					applyType,
					globsText: ""
				};
			}
		}
		/**
		* Rewrite frontmatter so the document classifies as `applyType`, preserving body and description when possible.
		* @param content - current full `.mdc` text.
		* @param applyType - desired Cursor apply mode.
		* @param globs - optional Specific globs; defaults to existing patterns or all files.
		* @returns updated full document text.
		*/
		function rewriteApplyType(content, applyType, globs) {
			let description = "";
			let body = "\n";
			let existingGlobs = [];
			try {
				const parsed = parseMdcDocument(content);
				description = parsed.description;
				body = parsed.body;
				existingGlobs = [...parsed.globs];
			} catch {
				body = content.endsWith("\n") || content.length === 0 ? content : `${content}\n`;
			}
			const nextDescription = description;
			let nextGlobs = globs !== void 0 ? [...globs] : existingGlobs;
			switch (applyType) {
				case "always": break;
				case "specific":
					if (nextGlobs.length === 0) nextGlobs = ["**/*"];
					break;
				default: return applyType;
			}
			return serializeMdcDocument({
				applyType,
				description: nextDescription,
				globs: nextGlobs,
				body
			});
		}
		//#endregion
		//#region \0dsh-css:D:\wwwroot\deepseek-harness\packages\client\ui-settings-rules\src\client\RulesSection.module.css.mjs
		const css = ".ixQcNa_section{max-width:720px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:12px;display:flex}.ixQcNa_title{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.ixQcNa_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:14px;line-height:22px}.ixQcNa_toolbar{flex-wrap:wrap;align-items:center;gap:10px;display:flex}.ixQcNa_list{flex-direction:column;gap:8px;margin:12px 0 0;padding:0;list-style:none;display:flex}.ixQcNa_rowCard{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;padding:12px 14px;transition:border-color .16s;display:flex}.ixQcNa_rowCard:hover{border-color:var(--dsw-alias-label-dimmed)}.ixQcNa_rowMain{flex-direction:column;flex:12rem;gap:4px;min-width:0;display:flex}.ixQcNa_rowIdentity{flex-wrap:wrap;align-items:center;gap:6px;min-width:0;display:inline-flex}.ixQcNa_rowName{color:var(--dsw-alias-label-primary);word-break:break-all;font-size:14px;font-weight:500;line-height:22px}.ixQcNa_badge{border:1px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-secondary);border-radius:4px;flex:none;padding:1px 6px;font-size:11px;line-height:16px}.ixQcNa_desc{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}.ixQcNa_globs{font-family:var(--ds-font-family-code,ui-monospace, monospace);color:var(--dsw-alias-label-dimmed);margin:0;font-size:12px;line-height:18px}.ixQcNa_rowActions{align-items:center;gap:4px;margin-left:auto;display:inline-flex}.ixQcNa_rowActions .dsh-btn-sm{border-radius:14px;height:28px;padding:0 10px;font-size:12px;line-height:18px}.ixQcNa_empty{border:1px dashed var(--dsw-alias-border-l3);text-align:center;border-radius:12px;flex-direction:column;align-items:center;gap:12px;margin:12px 0 0;padding:28px 16px;display:flex}.ixQcNa_emptyText{color:var(--dsw-alias-label-tertiary);max-width:28rem;margin:0;font-size:14px;line-height:22px}.ixQcNa_hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.ixQcNa_error{color:var(--dsw-alias-state-error-primary);margin:0;font-size:12px;line-height:18px}.ixQcNa_editor{background:var(--dsw-alias-bg-module-platform);border-radius:12px;flex-direction:column;gap:16px;padding:16px 18px;display:flex}.ixQcNa_editorHeader{border-bottom:1px solid var(--dsw-alias-border-l2);flex-direction:column;gap:4px;padding-bottom:4px;display:flex}.ixQcNa_editorTitle{color:var(--dsw-alias-label-primary);margin:0;font-size:14px;font-weight:500;line-height:22px}.ixQcNa_editorSubtitle{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.ixQcNa_editorPath{font-family:var(--ds-font-family-code,ui-monospace, monospace);color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.ixQcNa_field{flex-direction:column;gap:6px;display:flex}.ixQcNa_fieldLabel{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;line-height:18px}.ixQcNa_fieldHint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.ixQcNa_input,.ixQcNa_textarea,.ixQcNa_select{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);width:100%;font:inherit;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;font-size:14px;line-height:22px;transition:border-color .16s,box-shadow .16s}.ixQcNa_input,.ixQcNa_select{height:32px;padding:0 10px}.ixQcNa_select{appearance:none;cursor:pointer;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");background-position:right 12px center;background-repeat:no-repeat;background-size:12px 12px;max-width:280px;padding-right:32px}.ixQcNa_textarea{resize:vertical;min-height:8rem;font-family:var(--ds-font-family-code,ui-monospace, monospace);padding:8px 10px;font-size:13px;line-height:20px}.ixQcNa_textareaBody{min-height:16rem}.ixQcNa_input:focus,.ixQcNa_textarea:focus,.ixQcNa_select:focus{border-color:var(--dsw-alias-brand-primary);outline:none;box-shadow:0 0 0 2px #6390ff26}.ixQcNa_input::placeholder,.ixQcNa_textarea::placeholder{color:var(--dsw-alias-label-dimmed)}.ixQcNa_editorActions{border-top:1px solid var(--dsw-alias-border-l2);justify-content:flex-end;gap:8px;padding-top:4px;display:flex}@media (prefers-reduced-motion:reduce){.ixQcNa_rowCard,.ixQcNa_input,.ixQcNa_textarea,.ixQcNa_select{transition:none}}";
		const tagId = "@lincenying/dsh-client-ui-settings-rules/RulesSection.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@lincenying/dsh-client-ui-settings-rules";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var RulesSection_module_css_default = {
			"badge": "ixQcNa_badge",
			"desc": "ixQcNa_desc",
			"editor": "ixQcNa_editor",
			"editorActions": "ixQcNa_editorActions",
			"editorHeader": "ixQcNa_editorHeader",
			"editorPath": "ixQcNa_editorPath",
			"editorSubtitle": "ixQcNa_editorSubtitle",
			"editorTitle": "ixQcNa_editorTitle",
			"empty": "ixQcNa_empty",
			"emptyText": "ixQcNa_emptyText",
			"error": "ixQcNa_error",
			"field": "ixQcNa_field",
			"fieldHint": "ixQcNa_fieldHint",
			"fieldLabel": "ixQcNa_fieldLabel",
			"globs": "ixQcNa_globs",
			"hint": "ixQcNa_hint",
			"input": "ixQcNa_input",
			"intro": "ixQcNa_intro",
			"list": "ixQcNa_list",
			"rowActions": "ixQcNa_rowActions",
			"rowCard": "ixQcNa_rowCard",
			"rowIdentity": "ixQcNa_rowIdentity",
			"rowMain": "ixQcNa_rowMain",
			"rowName": "ixQcNa_rowName",
			"section": "ixQcNa_section",
			"select": "ixQcNa_select",
			"textarea": "ixQcNa_textarea",
			"textareaBody": "ixQcNa_textareaBody",
			"title": "ixQcNa_title",
			"toolbar": "ixQcNa_toolbar"
		};
		//#endregion
		//#region lib/types/client/RulesSection.js
		/**
		* Settings「规则」section: list / create / edit / delete `.dsh/rules/*.mdc` like Cursor
		* (apply-mode picker + full-document editor; frontmatter stays in the file text).
		*/
		/**
		* Render the project-rules Settings page.
		* @param props - runtime + inject face.
		* @returns section content.
		*/
		function RulesSection(props) {
			const { controller, useSnapshot, useSessions, t } = props;
			return (0, react_jsx_runtime.jsx)(Loaded, {
				controller,
				useSnapshot,
				useSessions,
				t
			});
		}
		function Loaded({ controller, useSnapshot, useSessions, t }) {
			const state = useSnapshot((snapshot) => snapshot);
			const workspaceRoot = useSessions((sessions) => readWorkspaceRoot(sessions));
			(0, react.useEffect)(() => {
				controller.load(workspaceRoot);
			}, [controller, workspaceRoot]);
			if (state.draft !== null) return (0, react_jsx_runtime.jsx)("section", {
				className: RulesSection_module_css_default.section,
				children: (0, react_jsx_runtime.jsx)(Editor, {
					draft: state.draft,
					t,
					error: state.error,
					onCancel: () => {
						controller.cancelDraft();
					},
					onSave: async (draft) => {
						await controller.save(workspaceRoot, draft);
					}
				})
			});
			const empty = state.status === "ready" && state.items.length === 0;
			return (0, react_jsx_runtime.jsxs)("section", {
				className: RulesSection_module_css_default.section,
				children: [
					(0, react_jsx_runtime.jsx)("h2", {
						className: RulesSection_module_css_default.title,
						children: t("nav")
					}),
					(0, react_jsx_runtime.jsx)("p", {
						className: RulesSection_module_css_default.intro,
						children: t("intro")
					}),
					(0, react_jsx_runtime.jsx)("div", {
						className: RulesSection_module_css_default.toolbar,
						children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							type: "button",
							variant: "primary",
							size: "md",
							onClick: () => {
								controller.beginCreate();
							},
							children: t("create")
						})
					}),
					state.status === "loading" ? (0, react_jsx_runtime.jsx)("p", {
						className: RulesSection_module_css_default.hint,
						children: t("loading")
					}) : null,
					workspaceRoot === void 0 && state.status === "ready" ? (0, react_jsx_runtime.jsx)("p", {
						className: RulesSection_module_css_default.hint,
						children: t("usingDefaultWorkspace")
					}) : null,
					workspaceRoot === void 0 && state.status === "error" ? (0, react_jsx_runtime.jsx)("p", {
						className: RulesSection_module_css_default.hint,
						children: t("noWorkspace")
					}) : null,
					state.status === "error" && state.error !== null ? (0, react_jsx_runtime.jsxs)("p", {
						className: RulesSection_module_css_default.error,
						role: "alert",
						children: [
							t("loadError"),
							": ",
							state.error
						]
					}) : null,
					state.actionError !== null ? (0, react_jsx_runtime.jsxs)("p", {
						className: RulesSection_module_css_default.error,
						role: "alert",
						children: [
							t("actionError"),
							": ",
							state.actionError
						]
					}) : null,
					empty ? (0, react_jsx_runtime.jsxs)("div", {
						className: RulesSection_module_css_default.empty,
						children: [(0, react_jsx_runtime.jsx)("p", {
							className: RulesSection_module_css_default.emptyText,
							children: t("empty")
						}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							type: "button",
							variant: "outline",
							size: "md",
							onClick: () => {
								controller.beginCreate();
							},
							children: t("create")
						})]
					}) : null,
					!empty && state.items.length > 0 ? (0, react_jsx_runtime.jsx)("ul", {
						className: RulesSection_module_css_default.list,
						children: state.items.map((item) => (0, react_jsx_runtime.jsx)(RuleRow, {
							item,
							t,
							onEdit: () => {
								controller.beginEdit(workspaceRoot, item.id);
							},
							onDelete: () => {
								if (!globalThis.confirm(t("deleteConfirm"))) return;
								controller.remove(workspaceRoot, item.id);
							}
						}, item.id))
					}) : null
				]
			});
		}
		function RuleRow({ item, t, onEdit, onDelete }) {
			return (0, react_jsx_runtime.jsxs)("li", {
				className: RulesSection_module_css_default.rowCard,
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: RulesSection_module_css_default.rowMain,
					children: [
						(0, react_jsx_runtime.jsxs)("div", {
							className: RulesSection_module_css_default.rowIdentity,
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.rowName,
								children: item.id
							}), (0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.badge,
								children: typeLabel(item.applyType, t)
							})]
						}),
						item.description.length > 0 ? (0, react_jsx_runtime.jsx)("span", {
							className: RulesSection_module_css_default.desc,
							children: item.description
						}) : null,
						item.applyType === "specific" && item.globs.length > 0 ? (0, react_jsx_runtime.jsx)("p", {
							className: RulesSection_module_css_default.globs,
							children: item.globs.join(" · ")
						}) : null
					]
				}), (0, react_jsx_runtime.jsxs)("div", {
					className: RulesSection_module_css_default.rowActions,
					children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: onEdit,
						children: t("edit")
					}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						onClick: onDelete,
						children: t("delete")
					})]
				})]
			});
		}
		function Editor({ draft, t, error, onCancel, onSave }) {
			const [local, setLocal] = (0, react.useState)(draft);
			const creating = draft.previousId === void 0;
			const controls = readApplyControls(local.content);
			const isInactive = controls.applyType === "inactive";
			const applyType = isInactive ? "always" : controls.applyType;
			const { globsText } = controls;
			return (0, react_jsx_runtime.jsxs)("form", {
				className: RulesSection_module_css_default.editor,
				onSubmit: (event) => {
					event.preventDefault();
					onSave(local);
				},
				children: [
					(0, react_jsx_runtime.jsxs)("header", {
						className: RulesSection_module_css_default.editorHeader,
						children: [(0, react_jsx_runtime.jsx)("h3", {
							className: RulesSection_module_css_default.editorTitle,
							children: creating ? t("editorCreateTitle") : t("editorEditTitle")
						}), (0, react_jsx_runtime.jsx)("p", {
							className: RulesSection_module_css_default.editorSubtitle,
							children: creating ? t("editorCreateSubtitle") : t("editorEditSubtitle")
						})]
					}),
					creating ? (0, react_jsx_runtime.jsxs)("label", {
						className: RulesSection_module_css_default.field,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.fieldLabel,
								children: t("filename")
							}),
							(0, react_jsx_runtime.jsx)("input", {
								className: RulesSection_module_css_default.input,
								value: local.filename,
								onChange: (event) => {
									setLocal({
										...local,
										filename: event.target.value
									});
								},
								placeholder: t("filenamePlaceholder"),
								autoComplete: "off",
								spellCheck: false
							}),
							(0, react_jsx_runtime.jsx)("p", {
								className: RulesSection_module_css_default.fieldHint,
								children: t("filenameHint")
							})
						]
					}) : (0, react_jsx_runtime.jsx)("p", {
						className: RulesSection_module_css_default.editorPath,
						children: t("editorPath").replace("{filename}", local.filename)
					}),
					(0, react_jsx_runtime.jsxs)("label", {
						className: RulesSection_module_css_default.field,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.fieldLabel,
								children: t("applyType")
							}),
							(0, react_jsx_runtime.jsx)("select", {
								className: RulesSection_module_css_default.select,
								value: applyType,
								onChange: (event) => {
									const next = event.target.value;
									setLocal({
										...local,
										content: rewriteApplyType(local.content, next)
									});
								},
								children: APPLY_TYPES.map((type) => (0, react_jsx_runtime.jsx)("option", {
									value: type,
									children: typeLabel(type, t)
								}, type))
							}),
							(0, react_jsx_runtime.jsx)("p", {
								className: RulesSection_module_css_default.fieldHint,
								children: isInactive ? t("hintInactive") : applyTypeHint(applyType, t)
							})
						]
					}),
					applyType === "specific" ? (0, react_jsx_runtime.jsxs)("label", {
						className: RulesSection_module_css_default.field,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.fieldLabel,
								children: t("globs")
							}),
							(0, react_jsx_runtime.jsx)("textarea", {
								className: RulesSection_module_css_default.textarea,
								value: globsText,
								onChange: (event) => {
									const globs = event.target.value.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
									setLocal({
										...local,
										content: rewriteApplyType(local.content, "specific", globs)
									});
								},
								rows: 3,
								placeholder: t("globsPlaceholder"),
								spellCheck: false
							}),
							(0, react_jsx_runtime.jsx)("p", {
								className: RulesSection_module_css_default.fieldHint,
								children: t("globsHint")
							})
						]
					}) : null,
					(0, react_jsx_runtime.jsxs)("label", {
						className: RulesSection_module_css_default.field,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: RulesSection_module_css_default.fieldLabel,
								children: t("content")
							}),
							(0, react_jsx_runtime.jsx)("textarea", {
								className: `${RulesSection_module_css_default.textarea} ${RulesSection_module_css_default.textareaBody}`,
								value: local.content,
								onChange: (event) => {
									setLocal({
										...local,
										content: event.target.value
									});
								},
								rows: 18,
								spellCheck: false,
								required: true
							}),
							(0, react_jsx_runtime.jsx)("p", {
								className: RulesSection_module_css_default.fieldHint,
								children: t("contentHint")
							})
						]
					}),
					error !== null ? (0, react_jsx_runtime.jsxs)("p", {
						className: RulesSection_module_css_default.error,
						role: "alert",
						children: [
							t("saveError"),
							": ",
							error
						]
					}) : null,
					(0, react_jsx_runtime.jsxs)("div", {
						className: RulesSection_module_css_default.editorActions,
						children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							type: "button",
							variant: "outline",
							size: "md",
							onClick: onCancel,
							children: t("cancel")
						}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							type: "submit",
							variant: "primary",
							size: "md",
							children: t("save")
						})]
					})
				]
			});
		}
		function typeLabel(type, t) {
			switch (type) {
				case "always": return t("typeAlways");
				case "specific": return t("typeSpecific");
				case "inactive": return t("typeInactive");
				default: return type;
			}
		}
		function applyTypeHint(type, t) {
			switch (type) {
				case "always": return t("hintAlways");
				case "specific": return t("hintSpecific");
				default: return type;
			}
		}
		//#endregion
		//#region lib/types/client/store.js
		/**
		* Snapshot store for the Settings Rules page over `remote.projectRules`.
		* @module @lincenying/dsh-client-ui-settings-rules
		*/
		/** Default new-rule template: full `.mdc` document (frontmatter + body), Cursor-style. */
		const NEW_RULE_TEMPLATE = `---
alwaysApply: true
---

`;
		const INITIAL = {
			status: "idle",
			error: null,
			actionError: null,
			items: [],
			draft: null
		};
		/**
		* Settings Rules page controller.
		*/
		var RulesSettingsStore = class {
			remote;
			store = createSnapshotStore(INITIAL);
			/** Last workspace root passed to {@link load}; reused on connection reset. */
			lastWorkspaceRoot;
			/**
			* @param remote - mounted `remote.projectRules` face.
			*/
			constructor(remote) {
				this.remote = remote;
			}
			set(patch) {
				this.store.set({
					...this.store.getSnapshot(),
					...patch
				});
			}
			/**
			* Load the rule list for a workspace root.
			* @param workspaceRoot - absolute session cwd, or undefined to use server default.
			*   Omit to reload the last root used by this store (connection-reset path).
			*/
			async load(workspaceRoot) {
				if (arguments.length > 0) this.lastWorkspaceRoot = workspaceRoot;
				const root = arguments.length > 0 ? workspaceRoot : this.lastWorkspaceRoot;
				this.set({
					status: "loading",
					error: null,
					actionError: null
				});
				const result = await this.remote.list(root);
				if (!result.ok) {
					this.set({
						status: "error",
						error: `${result.error.code}: ${result.error.message}`,
						actionError: null,
						items: [],
						draft: null
					});
					return;
				}
				this.set({
					status: "ready",
					error: null,
					actionError: null,
					items: result.value,
					draft: this.store.getSnapshot().draft
				});
			}
			/** Open a create draft with a Cursor-like Always template. */
			beginCreate() {
				this.set({
					actionError: null,
					draft: {
						filename: "",
						content: NEW_RULE_TEMPLATE
					}
				});
			}
			/**
			* Open an edit draft for an existing rule (full `.mdc` text).
			* @param workspaceRoot - absolute session cwd, or undefined to use server default.
			* @param id - rule id.
			*/
			async beginEdit(workspaceRoot, id) {
				const result = await this.remote.read(workspaceRoot, id);
				if (!result.ok) {
					this.set({ actionError: `${result.error.code}: ${result.error.message}` });
					return;
				}
				const detail = result.value;
				this.set({
					actionError: null,
					draft: {
						filename: detail.id,
						previousId: detail.id,
						content: detailToMdcContent(detail)
					}
				});
			}
			/** Clear the editor draft and return to the list. */
			cancelDraft() {
				this.set({
					draft: null,
					error: null
				});
			}
			/**
			* Parse the draft `.mdc` text and persist it.
			* @param workspaceRoot - absolute session cwd, or undefined to use server default.
			* @param draft - editor draft.
			*/
			async save(workspaceRoot, draft) {
				let parsed;
				try {
					parsed = parseMdcDocument(draft.content);
				} catch (error) {
					const message = error instanceof Error ? error.message : String(error);
					this.set({ error: message });
					return;
				}
				const input = {
					id: resolveFilename(draft.filename, draft.content, draft.previousId),
					...draft.previousId !== void 0 ? { previousId: draft.previousId } : {},
					applyType: toSettingsApplyType(parsed.applyType),
					description: parsed.description,
					globs: [...parsed.globs],
					body: parsed.body
				};
				const result = await this.remote.write(workspaceRoot, input);
				if (!result.ok) {
					this.set({ error: `${result.error.code}: ${result.error.message}` });
					return;
				}
				this.set({
					draft: null,
					error: null,
					actionError: null
				});
				await this.load(workspaceRoot);
			}
			/**
			* Delete a rule and reload.
			* @param workspaceRoot - absolute session cwd, or undefined to use server default.
			* @param id - rule id.
			*/
			async remove(workspaceRoot, id) {
				const result = await this.remote.delete(workspaceRoot, id);
				if (!result.ok) {
					this.set({ actionError: `${result.error.code}: ${result.error.message}` });
					return;
				}
				await this.load(workspaceRoot);
			}
		};
		/**
		* Resolve the on-disk id: explicit filename, else previous id, else first markdown heading, else `untitled-rule`.
		* @param filename - editor filename field.
		* @param content - full `.mdc` text.
		* @param previousId - id when editing.
		* @returns posix id without `.mdc`.
		*/
		function resolveFilename(filename, content, previousId) {
			const trimmed = filename.trim().replaceAll("\\", "/").replace(/\.mdc$/i, "");
			if (trimmed.length > 0) return trimmed;
			if (previousId !== void 0 && previousId.length > 0) return previousId;
			const heading = content.match(/^#\s+(.+)$/m);
			if (heading?.[1] !== void 0) {
				const slug = heading[1].trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
				if (slug.length > 0) return slug;
			}
			return "untitled-rule";
		}
		//#endregion
		//#region lib/types/client/locales.js
		/** Locales for the Settings Rules section. */
		const zh = {
			nav: "规则",
			intro: "管理当前工作区 `.dsh/rules` 下的 `.mdc` 项目规则。可选择应用方式；规则正文是完整 `.mdc`（含 frontmatter）。",
			empty: "尚无项目规则。新建一条，或在工作区 `.dsh/rules` 下添加 `.mdc` 文件。",
			loading: "加载中…",
			create: "新建规则",
			edit: "编辑",
			save: "保存",
			cancel: "取消",
			delete: "删除",
			editorCreateTitle: "新建规则",
			editorCreateSubtitle: "选择应用方式，并编辑完整 `.mdc` 内容。文件名可留空，将按标题自动生成。",
			editorEditTitle: "编辑规则",
			editorEditSubtitle: "应用方式会写回 frontmatter；下方可编辑完整文件。",
			filename: "文件名（可选）",
			filenamePlaceholder: "留空则按正文一级标题生成",
			filenameHint: "相对 `.dsh/rules`，不含 `.mdc`。例如 `karpathy-guidelines`。",
			/** `{filename}` is the rule basename without extension. */
			editorPath: ".dsh/rules/{filename}.mdc",
			applyType: "应用方式",
			typeAlways: "始终应用",
			typeSpecific: "应用到特定文件",
			typeInactive: "不自动注入",
			hintAlways: "写入 `alwaysApply: true`；每轮自动注入正文。",
			hintSpecific: "写入 `globs`；上下文路径命中时自动注入。",
			hintInactive: "`alwaysApply: false` 且无 `globs`；不会进入系统提示词。在编辑器中选择应用方式以启用。",
			globs: "Glob 模式",
			globsPlaceholder: "**/*.ts\npackages/**/*.tsx",
			globsHint: "每行一个；会写入 frontmatter 的 `globs`。",
			content: "规则内容",
			contentHint: "完整 `.mdc`：frontmatter + Markdown 正文。改应用方式会同步改 frontmatter。",
			noWorkspace: "当前会话没有工作区路径。",
			usingDefaultWorkspace: "当前无活跃会话，使用默认工作区。",
			loadError: "加载规则失败",
			saveError: "保存失败",
			actionError: "操作失败",
			deleteConfirm: "确定删除该规则？"
		};
		const en = {
			nav: "Rules",
			intro: "Manage `.mdc` project rules under `.dsh/rules`. Pick an apply mode; the editor holds the full `.mdc` (frontmatter included).",
			empty: "No project rules yet. Create one, or add `.mdc` files under `.dsh/rules`.",
			loading: "Loading…",
			create: "New rule",
			edit: "Edit",
			save: "Save",
			cancel: "Cancel",
			delete: "Delete",
			editorCreateTitle: "New rule",
			editorCreateSubtitle: "Choose apply mode and edit the full `.mdc`. Filename may be empty; it is derived from the first heading.",
			editorEditTitle: "Edit rule",
			editorEditSubtitle: "Apply mode rewrites frontmatter; edit the full file below.",
			filename: "Filename (optional)",
			filenamePlaceholder: "Leave blank to derive from the first heading",
			filenameHint: "Path under `.dsh/rules` without `.mdc`, e.g. `karpathy-guidelines`.",
			/** `{filename}` is the rule basename without extension. */
			editorPath: ".dsh/rules/{filename}.mdc",
			applyType: "Apply mode",
			typeAlways: "Always Apply",
			typeSpecific: "Apply to Specific Files",
			typeInactive: "Not auto-attached",
			hintAlways: "Sets `alwaysApply: true`; body auto-attaches every turn.",
			hintSpecific: "Sets `globs`; auto-attaches when in-context paths match.",
			hintInactive: "`alwaysApply: false` with no `globs`; not injected into the system prompt. Pick an apply mode below to enable.",
			globs: "Glob patterns",
			globsPlaceholder: "**/*.ts\npackages/**/*.tsx",
			globsHint: "One per line; written to frontmatter `globs`.",
			content: "Rule contents",
			contentHint: "Full `.mdc`: frontmatter + Markdown body. Changing apply mode updates frontmatter.",
			noWorkspace: "Current session has no workspace path.",
			usingDefaultWorkspace: "No active session; using default workspace.",
			loadError: "Failed to load rules",
			saveError: "Save failed",
			actionError: "Action failed",
			deleteConfirm: "Delete this rule?"
		};
		//#endregion
		//#region lib/types/client/index.js
		/** Project-rules Settings section: list/edit `.dsh/rules` via the host `projectRules` Remote. */
		/** Dictionary namespace owned by this plugin. */
		const NS = "settings.rules";
		/** Services required by Settings registration and the Remote mount. */
		const inject = [
			"slots",
			"locale",
			"remote"
		];
		/**
		* Mount `projectRules` and register the Settings「规则」section.
		* Self-mounts the Remote contribution so official api-remotes need not depend on this opt-in plugin.
		* @param ctx - client root context.
		* @returns disposer that unmounts the Remote contribution.
		*/
		async function apply(ctx) {
			const unmount = await ctx.remote.$mount(TYPERT_REMOTE);
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-settings-rules: dictionaries");
			const controller = new RulesSettingsStore(wrapProjectRulesRemote(ctx.get("remote.projectRules")));
			const t = ctx.locale.bind(NS);
			const injected = () => ({
				controller,
				hooks: { snapshot: controller.store },
				t
			});
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "rules",
				order: 5,
				label: () => t("nav"),
				locale: NS,
				inject: injected
			}, RulesSection));
			ctx.effect(() => ctx.on("connection/reset", () => {
				if (controller.store.getSnapshot().status === "idle") return;
				controller.load();
			}), "ui-settings-rules: connection reset");
			return async () => {
				await unmount();
			};
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map