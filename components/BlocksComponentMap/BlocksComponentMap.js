import { flatListToHierarchical } from '@faustwp/core';
import * as Blocks from '@/wp-blocks';

export const BlocksComponentMap = ({ data: { editorBlocks } }) => {
    const hierarchicalBlocks = flatListToHierarchical(editorBlocks, {
        idKey: 'clientId',
        parentKey: 'parentClientId',
        childrenKey: 'children',
    });

    return (
        <main className="document-content">
            {hierarchicalBlocks?.map((block, index) => blockRenderer(block, index))}
        </main>
    );
};

const isCoreBlock = (block) => block?.__typename?.startsWith('Core') ?? false;

export const blockRenderer = (
    { __typename: acfTypeName = null, clientId, layoutOptions = null, ...restProps },
    index,
    isChild = false,
    keyPrefix = '',
    renderedIds = new Set(),
) => {
    try {
        const ComponentName = acfTypeName.replace(/^Acf/, '');
        const BlockComponent = Blocks[ComponentName] ?? null;

        if (!BlockComponent) {
            console.warn('No component found for:', ComponentName);
            return null;
        }

        const blockSlug = ComponentName.toLowerCase();
        const { __typename = null, ...blockProps } = restProps[blockSlug] || {};
        const allChildren = restProps.children || [];
        // Core text blocks (only allowed inside the Text module) are passed to their parent as HTML
        const coreChildren = allChildren.filter(isCoreBlock);
        const children = allChildren.filter((child) => !isCoreBlock(child));

        // Prevent circular references
        const blockId = restProps.clientId || restProps.id;

        if (blockId && renderedIds.has(blockId)) {
            console.warn('Circular reference detected for block:', blockId);
            return null;
        }

        const newRenderedIds = new Set(renderedIds);

        if (blockId) {
            newRenderedIds.add(blockId);
        }

        return BlockComponent({
            // key: `${keyPrefix}${blockSlug}-${index}`,
            key: clientId,
            blockSlug,
            layoutOptions,
            isChild,
            ...blockProps,
            innerHtml: coreChildren.length
                ? coreChildren
                      .map((child) => child.renderedHtml ?? '')
                      // Skip empty blocks, e.g. the starting paragraph left in a block that only has legacy content
                      .filter((html) => html.replace(/<[^>]*>|&nbsp;|\s/g, ''))
                      .join('')
                : null,
            children: children.map((child, childIndex) =>
                blockRenderer(child, childIndex, true, `${keyPrefix}${ComponentName}-`, newRenderedIds),
            ),
        });
    } catch (error) {
        console.error('Error rendering block:', error);

        return null;
    }
};
