<script setup lang="ts">
import { ref } from 'vue';
import { useToast } from '@/composables/useToast';
import { Flag, AlertTriangle, Info } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import {
  EmptyState,
  LoadingState,
  ConfirmDialog,
  SearchInput,
  KeyValueEditor,
  PercentageInput,
  JsonEditor,
} from '@/components/common';

const { toast, success, error, warning, info } = useToast();

const switchValue = ref(false);
const sliderValue = ref([50]);
const checkboxValue = ref(false);
const selectValue = ref('');
const searchValue = ref('');
const percentageValue = ref(50);
const jsonValue = ref('{\n  "key": "value"\n}');
const keyValuePairs = ref([
  { key: 'color', value: 'blue' },
  { key: 'size', value: 'medium' },
]);
const confirmDialogOpen = ref(false);
const dialogOpen = ref(false);
</script>

<template>
  <TooltipProvider>
    <div class="container mx-auto py-8 px-4 space-y-12">
      <div>
        <h1 class="text-3xl font-bold mb-2">Component Showcase</h1>
        <p class="text-muted-foreground">All shadcn-vue and custom components for Flagr UI v2</p>
      </div>

      <!-- Buttons -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Buttons</h2>
        <div class="flex flex-wrap gap-4">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <Separator />

      <!-- Form Inputs -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Form Inputs</h2>
        <div class="grid gap-6 max-w-md">
          <div class="space-y-2">
            <Label>Text Input</Label>
            <Input placeholder="Enter text..." />
          </div>
          <div class="space-y-2">
            <Label>Textarea</Label>
            <Textarea placeholder="Enter longer text..." />
          </div>
          <div class="space-y-2">
            <Label>Select</Label>
            <Select v-model="selectValue">
              <SelectTrigger>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="option1">Option 1</SelectItem>
                <SelectItem value="option2">Option 2</SelectItem>
                <SelectItem value="option3">Option 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center space-x-2">
            <Checkbox id="checkbox" v-model:checked="checkboxValue" />
            <Label for="checkbox">Accept terms and conditions</Label>
          </div>
          <div class="flex items-center space-x-2">
            <Switch id="switch" v-model="switchValue" />
            <Label for="switch">Enable feature</Label>
          </div>
          <div class="space-y-2">
            <Label>Slider: {{ sliderValue[0] }}</Label>
            <Slider v-model="sliderValue" :max="100" :step="1" />
          </div>
        </div>
      </section>

      <Separator />

      <!-- Custom Components -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Custom Components</h2>
        <div class="grid gap-6">
          <Card class="max-w-md">
            <CardHeader>
              <CardTitle>Search Input</CardTitle>
              <CardDescription>Debounced search with clear button</CardDescription>
            </CardHeader>
            <CardContent>
              <SearchInput
                v-model="searchValue"
                placeholder="Search flags..."
                @search="toast({ title: 'Search', description: `Searching for: ${$event}` })"
              />
            </CardContent>
          </Card>

          <Card class="max-w-md">
            <CardHeader>
              <CardTitle>Percentage Input</CardTitle>
              <CardDescription>Input constrained to 0-100%</CardDescription>
            </CardHeader>
            <CardContent>
              <PercentageInput v-model="percentageValue" />
            </CardContent>
          </Card>

          <Card class="max-w-md">
            <CardHeader>
              <CardTitle>JSON Editor</CardTitle>
              <CardDescription>Textarea with JSON validation</CardDescription>
            </CardHeader>
            <CardContent>
              <JsonEditor v-model="jsonValue" />
            </CardContent>
          </Card>

          <Card class="max-w-md">
            <CardHeader>
              <CardTitle>Key-Value Editor</CardTitle>
              <CardDescription>Dynamic key-value pairs</CardDescription>
            </CardHeader>
            <CardContent>
              <KeyValueEditor v-model="keyValuePairs" />
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator />

      <!-- Cards -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Cards</h2>
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Card Title</CardTitle>
              <CardDescription>Card description goes here</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Card content with some text.</p>
            </CardContent>
            <CardFooter>
              <Button>Action</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      <Separator />

      <!-- Badges -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Badges</h2>
        <div class="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
      </section>

      <Separator />

      <!-- Alerts -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Alerts</h2>
        <div class="space-y-4 max-w-lg">
          <Alert>
            <Info class="h-4 w-4" />
            <AlertTitle>Default Alert</AlertTitle>
            <AlertDescription>This is a default alert message.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTriangle class="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Something went wrong!</AlertDescription>
          </Alert>
        </div>
      </section>

      <Separator />

      <!-- Tables -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Table</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Description</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Feature A</TableCell>
              <TableCell><Badge>Enabled</Badge></TableCell>
              <TableCell class="text-muted-foreground">A feature flag</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Feature B</TableCell>
              <TableCell><Badge variant="secondary">Disabled</Badge></TableCell>
              <TableCell class="text-muted-foreground">Another flag</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      <Separator />

      <!-- Tabs -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Tabs</h2>
        <Tabs default-value="tab1" class="max-w-md">
          <TabsList>
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
            <TabsTrigger value="tab2">Tab 2</TabsTrigger>
            <TabsTrigger value="tab3">Tab 3</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content for Tab 1</TabsContent>
          <TabsContent value="tab2">Content for Tab 2</TabsContent>
          <TabsContent value="tab3">Content for Tab 3</TabsContent>
        </Tabs>
      </section>

      <Separator />

      <!-- Dialogs & Overlays -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Dialogs & Overlays</h2>
        <div class="flex flex-wrap gap-4">
          <Dialog v-model:open="dialogOpen">
            <DialogTrigger as-child>
              <Button variant="outline">Open Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog Title</DialogTitle>
                <DialogDescription>This is a dialog description.</DialogDescription>
              </DialogHeader>
              <div class="py-4">Dialog content goes here.</div>
              <DialogFooter>
                <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
                <Button @click="dialogOpen = false">Confirm</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button variant="outline" @click="confirmDialogOpen = true">
            Confirm Dialog
          </Button>
          <ConfirmDialog
            v-model:open="confirmDialogOpen"
            title="Delete Flag"
            description="Are you sure you want to delete this flag? This action cannot be undone."
            confirm-text="Delete"
            variant="destructive"
            @confirm="success('Flag deleted'); confirmDialogOpen = false"
            @cancel="info('Cancelled')"
          />

          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="outline">Dropdown Menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger as-child>
              <Button variant="outline">Popover</Button>
            </PopoverTrigger>
            <PopoverContent class="w-80">
              <div class="grid gap-4">
                <div class="space-y-2">
                  <h4 class="font-medium leading-none">Popover Title</h4>
                  <p class="text-sm text-muted-foreground">
                    Popover content with more information.
                  </p>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button variant="outline">Hover for Tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Tooltip content</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </section>

      <Separator />

      <!-- Toast Notifications -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Toast Notifications</h2>
        <div class="flex flex-wrap gap-4">
          <Button @click="toast({ title: 'Default Toast' })">
            Default
          </Button>
          <Button variant="outline" @click="success({ title: 'Success!', description: 'Operation completed.' })">
            Success
          </Button>
          <Button variant="outline" @click="error({ title: 'Error!', description: 'Something went wrong.' })">
            Error
          </Button>
          <Button variant="outline" @click="warning({ title: 'Warning', description: 'Please review.' })">
            Warning
          </Button>
          <Button variant="outline" @click="info({ title: 'Info', description: 'For your information.' })">
            Info
          </Button>
        </div>
      </section>

      <Separator />

      <!-- Loading & Empty States -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Loading & Empty States</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Loading Spinner</CardTitle>
            </CardHeader>
            <CardContent>
              <LoadingState text="Loading data..." />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loading Skeleton</CardTitle>
            </CardHeader>
            <CardContent>
              <LoadingState variant="skeleton" :skeleton-count="4" />
            </CardContent>
          </Card>

          <Card class="md:col-span-2">
            <CardHeader>
              <CardTitle>Empty State</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyState
                :icon="Flag"
                title="No flags found"
                description="Get started by creating your first feature flag."
                action-label="Create Flag"
                @action="toast({ title: 'Create flag clicked' })"
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator />

      <!-- Skeleton -->
      <section>
        <h2 class="text-xl font-semibold mb-4">Skeleton</h2>
        <div class="flex items-center space-x-4">
          <Skeleton class="h-12 w-12 rounded-full" />
          <div class="space-y-2">
            <Skeleton class="h-4 w-[250px]" />
            <Skeleton class="h-4 w-[200px]" />
          </div>
        </div>
      </section>
    </div>
  </TooltipProvider>
</template>
