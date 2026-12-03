import { getLayoutProps } from '@/helpers';
import { addClassToTopLevel } from './helpers';

/**
 * The text is edited as core text inner blocks (paragraph, heading, list, quote).
 * - Frontend: `innerHtml` is their rendered HTML (see blockRenderer); `content` is the legacy
 *   WYSIWYG field, used until the block has been converted in the editor.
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

    if (hasChildren) {
        return <div {...attributes}>{children}</div>;
    }

    const source = innerHtml || content || '';
    // Same output as the [mono] shortcode, so the global .font-mono rules apply per element
    const html = isMono ? addClassToTopLevel(source, 'font-mono') : source;

    return <div {...attributes} dangerouslySetInnerHTML={{ __html: html }} />;
}
