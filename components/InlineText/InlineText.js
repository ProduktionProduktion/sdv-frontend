import { useEffect, useRef } from 'react';

/**
 * Renders a plain text ACF field. In the block editor (when `inlineEdit` is passed by the CMS
 * editor script) the element becomes editable in place and writes the raw field value back to
 * the block; on the frontend it just renders `html`.
 *
 * @param {object} props
 * @param {string} [props.as] Element to render.
 * @param {string} props.name ACF field name, e.g. "heading".
 * @param {string} props.html Processed field value rendered on the frontend.
 * @param {{ get: (name: string) => string, set: (name: string, value: string) => void } | null} [props.inlineEdit]
 * @param {string} [props.placeholder]
 */
export function InlineText({ as: Tag = 'span', name, html, inlineEdit = null, placeholder, ...rest }) {
    if (!inlineEdit) {
        return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html ?? '' }} />;
    }

    return <EditableText Tag={Tag} name={name} inlineEdit={inlineEdit} placeholder={placeholder} {...rest} />;
}

function EditableText({ Tag, name, inlineEdit, placeholder = 'Type to edit…', ...rest }) {
    const ref = useRef(null);
    const value = inlineEdit.get(name) ?? '';

    // Uncontrolled while focused, so re-renders from ACF don't move the caret
    useEffect(() => {
        const element = ref.current;

        if (element && element.ownerDocument.activeElement !== element && element.textContent !== value) {
            element.textContent = value;
        }
    }, [value]);

    const commit = () => {
        const element = ref.current;

        if (element) {
            inlineEdit.set(name, element.textContent.replace(/\n/g, ' '));
        }
    };

    return (
        <Tag
            {...rest}
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            spellCheck
            data-inline-field={name}
            data-placeholder={placeholder}
            onBlur={commit}
            onKeyDown={(event) => {
                // Keep Gutenberg's block shortcuts (Enter, Backspace, arrows…) out of the field
                event.stopPropagation();

                if (event.key === 'Enter') {
                    event.preventDefault();
                    event.currentTarget.blur();
                } else if (event.key === 'Escape') {
                    event.currentTarget.textContent = inlineEdit.get(name) ?? '';
                    event.currentTarget.blur();
                }
            }}
            onPaste={(event) => {
                event.preventDefault();
                const text = event.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ');
                event.currentTarget.ownerDocument.execCommand('insertText', false, text);
            }}
        />
    );
}
