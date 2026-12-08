/**
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://example.com/custom-dunning?_fs_dunning=1&_fs_license_id=81&_fs_authorization=FSLA-somesupersecretstring&_fs_plugin_id=55&_fs_plan_id=537&_fs_coupon=SAVE10&_fs_loadingImageAlt=%22%3E%3Cimg%20src%3Dx%20onerror%3D%22window.__dunningTest%3D1%22%3E&_fs_loadingImageUrl=x%22%20onerror%3D%22window.__dunningTest%3D1&_fs_modal_title=Custom&_fs_success=alert"}
 */

import { screen } from '@testing-library/dom';
import { restoreDunningIfPresent } from './dunning';
import { Dunning } from './services/dunning';

describe('Dunning options', () => {
    test('does not read JS-only options from the URL', () => {
        const options = new Dunning(window.location.href).getCheckoutOptions();

        expect(options).not.toHaveProperty('loadingImageAlt');
        expect(options).not.toHaveProperty('loadingImageUrl');
        expect(options).not.toHaveProperty('modal_title');
        expect(options).not.toHaveProperty('success');

        // Regular checkout params are still forwarded.
        expect(options).toMatchObject({
            product_id: '55',
            plan_id: '537',
            license_id: '81',
            coupon: 'SAVE10',
            dunning: '1',
        });
    });

    test('uses the default loader and title', async () => {
        const checkout = (await restoreDunningIfPresent())!;

        expect(checkout).toBeDefined();

        const guid = checkout.getGuid();
        const loaderImages = document.querySelectorAll(
            `#fs-loader-${guid} img`
        );

        expect(loaderImages).toHaveLength(1);
        expect(loaderImages[0].getAttribute('alt')).toBe(
            'Loading Freemius Checkout'
        );
        expect(loaderImages[0].getAttribute('src')).toContain('spinner.svg');
        expect((window as any).__dunningTest).toBeUndefined();

        const iFrame = screen.getByTestId(`fs-checkout-page-${guid}`);

        expect(iFrame.getAttribute('title')).not.toBe('Custom');

        // The hash carries the parent page URL, so only inspect the query.
        const query = new URL(iFrame.getAttribute('src')!).searchParams;

        expect(query.has('loadingImageAlt')).toBe(false);
        expect(query.has('loadingImageUrl')).toBe(false);
        expect(query.has('modal_title')).toBe(false);
        expect(query.get('coupon')).toBe('SAVE10');
    });
});
