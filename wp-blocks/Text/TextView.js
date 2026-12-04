import { getLayoutProps } from '@/helpers';
import { addClassToTopLevel } from './helpers';

const withMono = (html, isMono) => (isMono ? addClassToTopLevel(html, 'font-mono') : html);

/**
 * The text is edited as core text inner blocks (paragraph, heading, list, quote).
 * - `content` is the legacy WYSIWYG field, rendered before the inner blocks while it has a value.
 * - Frontend: `innerHtml` is the inner blocks' rendered HTML (see blockRenderer).
 * - Editor: `children` is the inner blocks slot.
 */
export function TextView({
    children,
    innerHtml,
    content,
    font,
    layoutOptions,
    isChild,
    blockSlug,
    getImageProps = null,
}) {
    const layoutProps = getLayoutProps(layoutOptions || {}, isChild, blockSlug, getImageProps);
    const isMono = font === 'mono';
    const classNames = [...layoutProps.classNames, isMono ? '-font-mono' : null].filter(Boolean);
    const attributes = { ...layoutProps.attributes, style: layoutProps.styles, className: classNames.join(' ') };
    const hasChildren = Array.isArray(children) ? children.length > 0 : !!children;

    // Same output as the [mono] shortcode, so the global .font-mono rules apply per element
    const legacyHtml = withMono(content || '', isMono);

    if (hasChildren) {
        return (
            <div {...attributes}>
                {legacyHtml && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: legacyHtml }} />}
                {children}
            </div>
        );
    }

    return <div {...attributes} dangerouslySetInnerHTML={{ __html: legacyHtml + withMono(innerHtml || '', isMono) }} />;
}
