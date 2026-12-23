import { EntityGrid, SelectEditor, type ListRequest, type ListResponse, type QuickFilter, type ToolButton, type Widget } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { TextDialog } from './TextDialog.ts';
import { isolated, LANGUAGES, say, type TextItem } from './texts.ts';

interface TextListRequest extends ListRequest {
  Missing?: string | undefined;
  Saved?: boolean;
}

interface TextListResponse extends ListResponse<TextItem> {
  AllTexts: number;
  MissingArabic: number;
  MissingEnglish: number;
}

/** Every text of the interface in both languages, with what is missing and how far each language is. */
export class TextGrid extends EntityGrid<TextItem> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Texts.TextGrid');

  protected override getColumnsKey() { return 'Texts.Text'; }
  protected override getDialogType() { return TextDialog; }
  protected override getIdProperty() { return 'Key'; }
  protected override getLocalTextPrefix() { return 'Texts.SavedText'; }
  protected override getService() { return 'Texts/Text'; }

  protected override getInitialTitle() { return say('Title'); }

  /** Texts are written in the code. The application adds them, not a person. */
  protected override getButtons(): ToolButton[] {
    return super.getButtons().filter(button => button.action !== 'add');
  }

  protected override getQuickFilters(): QuickFilter<Widget<any>, any>[] {
    return [{
      field: 'Show',
      type: SelectEditor,
      title: say('Show'),
      options: { emptyOptionText: say('ShowAll'), items: [['any', say('MissingAny')], ['ar', say('MissingArabic')], ['en', say('MissingEnglish')], ['saved', say('SavedOnly')]] },
      handler: args => {
        const request = args.request as TextListRequest;
        request.Saved = args.value === 'saved';
        request.Missing = args.active && args.value !== 'saved' ? args.value : undefined;
        args.handled = true;
      },
    }];
  }

  protected override getColumns(): Column<TextItem>[] {
    const columns = super.getColumns();
    const key = columns.find(c => c.field === 'Key');
    if (key) key.format = this.itemLink(undefined, undefined, ({ item }) => isolated(item?.Key ?? ''));
    for (const { field, lang } of LANGUAGES) {
      const column = columns.find(c => c.field === field);
      if (column) column.format = ({ item }) => item?.[field] == null ? muted(say('NoText')) : isolated(item[field], lang);
    }
    const state = columns.find(c => c.field === 'State');
    if (state) {
      state.format = ({ item }) => {
        if (item?.Arabic == null || item.English == null) return say(item?.MissingSince ? 'MissingShown' : 'Missing');
        return item.ArabicSaved || item.EnglishSaved ? say('Changed') : '';
      };
    }
    return columns;
  }

  /** The page has no other title. */
  protected override afterInit() {
    super.afterInit();
    const title = this.domNode.querySelector('.title-text');
    title?.setAttribute('role', 'heading');
    title?.setAttribute('aria-level', '1');
    /* Its line is there from the start, or the whole table moves down when the numbers arrive. */
    this.setSubtitle('\u00A0');
  }

  protected override onViewProcessData(response: ListResponse<TextItem>) {
    const { AllTexts: all, MissingArabic: arabic, MissingEnglish: english } = response as TextListResponse;
    this.setSubtitle(`${say('ProgressArabic', all - arabic, all)} · ${say('ProgressEnglish', all - english, all)}`);
    return super.onViewProcessData(response);
  }
}

function muted(text: string) {
  const element = document.createElement('span');
  element.className = 'text-muted';
  element.textContent = text;
  return element;
}
