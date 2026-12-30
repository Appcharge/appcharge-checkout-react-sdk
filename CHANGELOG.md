# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [4.7.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.6.1...v4.7.0) (2026-12-30)


### Features

* add onReady for headless payment methods ([#37](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/37)) ([6e8cf0a](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/6e8cf0a65767943f3f848ccba9910d0fc3966dc6))
* add redirect mode for full-page checkout ([#38](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/38)) ([adf73b8](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/adf73b83ca835d6b1cf15963cb9cb0cbc0d38a8d))
* support headless checkout and full-screen 3DS ([#36](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/36)) ([52f5a16](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/52f5a16d22fd4d64b5fb713aeadd37d00ddf8a1e))

### [4.6.1](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.6.0...v4.6.1) (2026-10-22)


### Bug Fixes

* republish 4.6.0 with missing build artifacts ([ade5282](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/ade5282f976678ce5309279e4fb1c655fbba1882))

## [4.6.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.5.0...v4.6.0) (2026-10-22)


### Features

* add new onPaymentMethodSelected event ([#35](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/35)) ([6d4ea8b](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/6d4ea8bb0242c4484adc07f826613721f0846825))

## [4.5.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.4.0...v4.5.0) (2026-10-19)


### Features

* add onPaymentButtonClicked event ([#34](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/34)) ([d61367f](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/d61367f97d7d63bc41764a98c4f8a714b79f1e38))


### Bug Fixes

* remove iOS 26 Safari Liquid Glass white band below checkout iframe ([#30](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/30)) ([d612f28](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/d612f28db3bc7b54002fb6e6c8538873cba231cc))

## [4.4.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.3.0...v4.4.0) (2026-06-17)


### Features

* support React 17 alongside React 18 ([#29](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/29)) ([b9a26ad](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/b9a26ad6de8bdd6f6dc0fd66582175a25449e953))

## [4.3.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.2.0...v4.3.0) (2026-06-05)


### Bug Fixes

* restore iframe full-screen styling dropped by tree-shaking ([d59a085](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/d59a0858415a062d098461673f4667927926c6e6))

## [4.2.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.1.1...v4.2.0) (2026-05-26)


### Features

* add checkout iframe preload for faster load times ([#27](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/27)) ([334dd73](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/334dd7346d3715b26568c371ec70894d9fafb06c))

### [4.1.1](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.1.0...v4.1.1) (2026-03-30)


### Bug Fixes

* :bug: Patch vulnerabilities ([#26](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/26)) ([ee192d2](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/ee192d2501537e8fcefa55917bdae05f7ea386d5))

## [4.1.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v4.0.0...v4.1.0) (2026-03-04)


### Features

* :sparkles: add new onPaymentIntent event ([#23](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/23)) ([fd6f4d1](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/fd6f4d1c9f63a71afcce16b679cd7a30097680b9))

## [4.0.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v3.3.0...v4.0.0) (2025-11-23)


### ⚠ BREAKING CHANGES

* :sparkles: add support for parsed url property, remove init and sessionToken (#21)

### Features

* :sparkles: add support for parsed url property, remove init and sessionToken ([#21](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/21)) ([43dff09](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/43dff093053adab011d0b58791e3ef21867f7892))

## [3.3.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v3.2.0...v3.3.0) (2025-04-03)


### Features

* :sparkles: add customization prop object ([#20](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/20)) ([293f481](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/293f481f7f7dcb85444b38b458879919ffd0ac16))

## [3.2.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v3.1.1...v3.2.0) (2025-03-03)


### Features

* :sparkles: add support for checkout background color ([#19](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/19)) ([31c6cef](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/31c6cefd07cb1f43aa5dd75689a7ccc0bc592008))

### [3.1.1](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v3.1.0...v3.1.1) (2025-02-05)

## [3.1.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v3.0.0...v3.1.0) (2025-02-05)


### Features

* :sparkles: add mode prop ([#18](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/18)) ([cbc9caa](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/cbc9caa003c8081ae32ed6e945d71751f44fc811))

## [3.0.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.3.2...v3.0.0) (2024-09-11)


### ⚠ BREAKING CHANGES

* publisherToken prop renamed to checkoutToken and is now mandatory

* :recycle: remove boot init call, change publisherToken prop name ([#17](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/17)) ([a836a63](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/a836a6344336a7cbdbb85c253f615b05c24b5ae5))

## [2.0.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.3.2...v2.0.0) (2024-09-11)


### ⚠ BREAKING CHANGES

* publisherToken prop renamed to checkoutToken and is now mandatory

* :recycle: remove boot init call, change publisherToken prop name ([#17](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/17)) ([a836a63](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/a836a6344336a7cbdbb85c253f615b05c24b5ae5))

### [1.3.2](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.3.0...v1.3.2) (2024-07-21)

## [1.3.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.2.0...v1.3.0) (2024-07-17)


### Features

* :sparkles: added player ID prop ([#12](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/12)) ([fea521a](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/fea521a034c2e08bae94ca5900b229f341537cfa))

## [1.2.0](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.1.15...v1.2.0) (2024-05-29)


### Features

* :sparkles: add support for publisher token ([#10](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/10)) ([a64a875](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/a64a8758b39115b891b68e47c14308543e0a4ae9))

### [1.1.15](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.1.11...v1.1.15) (2024-05-28)


### Bug Fixes

* :adhesive_bandage: fix iframe height ([ed3168d](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/ed3168de0ab919eaafe19edef50e4a6ad03b5cfd))

### [1.1.11](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.1.10...v1.1.11) (2024-04-15)


### Bug Fixes

* :art: fix overlay width ([53c9b89](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/53c9b895ec315686e6e9812c17d9e83eb13d76cb))

### [1.1.10](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v1.1.9...v1.1.10) (2024-04-07)

### [1.1.9](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v0.1.8...v1.1.9) (2024-04-07)

### [0.1.8](https://github.com/Appcharge/appcharge-checkout-react-sdk/compare/v0.1.7...v0.1.8) (2024-04-07)


### Features

* :sparkles: this is a test ([#7](https://github.com/Appcharge/appcharge-checkout-react-sdk/issues/7)) ([92a6cea](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/92a6ceace3929a329497d197e2327e7241f0275d))

### 0.1.7 (2024-03-28)


### Features

* :sparkles: added get price point feature ([116914b](https://github.com/Appcharge/appcharge-checkout-react-sdk/commit/116914ba0e54fc838164c128063e71349ed3b388))
