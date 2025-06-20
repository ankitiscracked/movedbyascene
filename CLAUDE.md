# Claude Development Guidelines

## Data Fetching with Tanstack Query

**ALWAYS use Tanstack Query for all data fetching operations.** This ensures consistent caching, loading states, error handling, and reactivity across the application.

### Key Principles:

1. **No direct async/await calls in components** - Use `useQuery` or `useMutation`
2. **Consistent query keys** - Use descriptive, hierarchical keys like `["reactions", sceneId]`
3. **Proper invalidation** - Use `queryClient.invalidateQueries()` after mutations
4. **Optimistic updates** - Update local cache immediately for better UX

### Examples:

#### Fetching Data:
```typescript
const { data: reactions, isPending, error } = useQuery({
  queryKey: ["reactions", sceneId],
  queryFn: () => fetchReactions(sceneId),
  enabled: () => !!sceneId,
  staleTime: 1000 * 60 * 5, // 5 minutes
});
```

#### Mutations:
```typescript
const { mutate: toggleReaction } = useMutation({
  mutationFn: ({ sceneId, reactionType }) => toggleReactionAPI(sceneId, reactionType),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["reactions"] });
  },
  onMutate: async ({ sceneId, reactionType }) => {
    // Optimistic update
    await queryClient.cancelQueries({ queryKey: ["reactions", sceneId] });
    const previousData = queryClient.getQueryData(["reactions", sceneId]);
    // Update cache optimistically
    return { previousData };
  },
});
```

### Query Key Conventions:
- User reactions: `["reactions", "user", sceneId]`
- Community reactions: `["reactions", "community", sceneId]`
- Scenes: `["scenes", date]`
- Thoughts: `["thoughts", sceneId]`
- QA: `["qa", sceneId]`

### Migration Guidelines:
When updating existing code:
1. Replace direct composable calls with `useQuery`
2. Move API calls to query functions
3. Add proper error and loading states
4. Implement optimistic updates for mutations
5. Use consistent query keys across components