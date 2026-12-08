import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

import { MarkdownEditor } from "../../markdownEditor/MarkdownEditor";

interface Props {
  title: string;
  author: string;
  description: string;
  onTitleChange: (value: string) => void;
  onAuthorChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export function BookMainInfo({
  title,
  author,
  description,
  onTitleChange,
  onAuthorChange,
  onDescriptionChange,
}: Props) {
  return (
    <Card className="rounded-3xl border-neutral-200 shadow-sm">
      <CardContent className="space-y-6 p-5 md:p-6">
        <div>
          <h2 className="text-base font-semibold">Основна інформація</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Основні дані про книгу та її опис
          </p>
        </div>

        <div className="grid gap-5">
          <div className="space-y-2">
            <Label>Назва книги</Label>

            <Input
              placeholder="Harry Potter"
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Автор</Label>

            <Input
              placeholder="J.K. Rowling"
              value={author}
              onChange={(event) => onAuthorChange(event.target.value)}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Опис книги</Label>

            <MarkdownEditor
              value={description}
              onChange={onDescriptionChange}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
