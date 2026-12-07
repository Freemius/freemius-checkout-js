import { screen } from '@testing-library/dom';
import { Style } from '../style';
import { Loader } from './index';

describe('Loader', () => {
    test('works for showing and hiding', async () => {
        const style = new Style('test-guid');
        const loader = new Loader(style, 'test-image-url', 'test-alt-text');

        loader.show();

        expect(screen.getByAltText('test-alt-text')).toBeInTheDocument();

        loader.hide();

        // It takes 200ms for the loader to hide
        await new Promise((resolve) => setTimeout(resolve, 210));

        expect(screen.queryByAltText('test-alt-text')).not.toBeInTheDocument();

        loader.show();

        expect(screen.getByAltText('test-alt-text')).toBeInTheDocument();

        loader.hideImmediate();

        expect(screen.queryByAltText('test-alt-text')).not.toBeInTheDocument();
    });

    test('sets the image url and alt text as plain attributes', () => {
        const style = new Style('test-guid-attrs');
        const altText = '"><img src=x onerror="window.__loaderTest=1">';
        const imageUrl = 'x" onerror="window.__loaderTest=1';
        const loader = new Loader(style, imageUrl, altText);

        loader.show();

        const wrapper = document.getElementById('fs-loader-test-guid-attrs')!;
        const images = wrapper.querySelectorAll('img');

        expect(images).toHaveLength(1);
        expect(images[0].getAttribute('alt')).toBe(altText);
        expect(images[0].getAttribute('src')).toBe(imageUrl);
        expect(images[0].hasAttribute('onerror')).toBe(false);

        loader.hideImmediate();
    });
});
