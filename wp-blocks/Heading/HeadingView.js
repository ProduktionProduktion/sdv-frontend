import { getLayoutProps } from '@/helpers';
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
}) {
    const layoutProps = getLayoutProps(layoutOptions || {}, isChild, blockSlug, getImageProps);

    const Tag = tag ? `${tag}` : `${h2}`;
    let classNames = [...layoutProps.classNames];

    if (align && (styles[align] ?? null)) {
        classNames.push(styles[align]);
    }

    if (customSize) {
        classNames.push(`-${customSize}`);
    }

    return (
        <Tag
            {...layoutProps.attributes}
            style={layoutProps.styles}
            className={classNames.join(' ')}
            dangerouslySetInnerHTML={{ __html: heading }}
        />
    );
}
