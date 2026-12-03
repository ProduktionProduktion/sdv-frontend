import { getLayoutProps } from '@/helpers';
import { InlineText } from '@/components/InlineText';
import styles from './Heading.module.css';

export function HeadingView({
    align,
    customSize,
    heading,
    tag,
    layoutOptions,
    isChild,
    blockSlug,
    getImageProps = null,
    inlineEdit = null,
}) {
    const layoutProps = getLayoutProps(layoutOptions || {}, isChild, blockSlug, getImageProps);

    // ACF select fields come through GraphQL as a list, e.g. ["h2"]
    const Tag = (Array.isArray(tag) ? tag[0] : tag) || 'h2';
    let classNames = [...layoutProps.classNames];

    if (align && (styles[align] ?? null)) {
        classNames.push(styles[align]);
    }

    if (customSize) {
        classNames.push(`-${customSize}`);
    }

    return (
        <InlineText
            as={Tag}
            name="heading"
            html={heading}
            inlineEdit={inlineEdit}
            placeholder="Heading"
            {...layoutProps.attributes}
            style={layoutProps.styles}
            className={classNames.join(' ')}
        />
    );
}
