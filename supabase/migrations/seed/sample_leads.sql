-- Sample data for Lead Inbox: 30 fictional leads with notes and status changes.
-- All names, companies and contact details are invented. Emails use example.com.
--
-- How to use:
--   1. In the owner_email line below, put the email you sign in to the app with.
--   2. Run the whole script once in the Supabase SQL Editor.
--   3. To remove the sample data later, run the DELETE at the bottom of this file.

DO $$
DECLARE
  owner_email text := 'YOUR_LOGIN_EMAIL';
  uid uuid;
  lid bigint;
  r record;
  n record;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = owner_email;

  IF uid IS NULL THEN
    RAISE EXCEPTION 'No user with email %. Set owner_email at the top of the script.', owner_email;
  END IF;

  FOR r IN
    SELECT * FROM (VALUES
      -- name, email, phone, final status, notes (oldest first)
      ('Olivia Bennett', 'olivia.bennett@example.com', '+1 555 0101'::text, 'contacted', ARRAY[
        'Runs a dental clinic with three chairs. The current site is not mobile friendly.',
        'Asked for a quote for a new website with a booking form. Budget of 3,000 USD approved.',
        'Wants to launch before March. Call booked for Thursday.']::text[]),
      ('Marcus Hale', 'marcus.hale@example.com', '+1 555 0102', 'contacted', ARRAY[
        'Auto repair shop. Referred by an existing client.',
        'Needs his Google Business Profile cleaned up and a new site. Ready to start this month.',
        'Sent the signed brief back the same day.']),
      ('Sofia Marino', 'sofia.marino@example.com', NULL, 'contacted', ARRAY[
        'Physiotherapy studio. Opening a second location in April, needs a site with online booking.',
        'Budget confirmed. She makes the decision herself.']),
      ('Daniel Okafor', 'daniel.okafor@example.com', '+1 555 0104', 'new', ARRAY[
        'Electrician. Filled in the contact form twice and called once.',
        'Wants monthly visibility care and asked about the price for 12 months.']),
      ('Hannah Weiss', 'hannah.weiss@example.com', NULL, 'contacted', ARRAY[
        'Hair salon. Asked for a proposal and replied to every email within an hour.',
        'Agreed on the scope. Waiting for the invoice.']),
      ('Liam Carter', 'liam.carter@example.com', '+1 555 0106', 'new', ARRAY[
        'Restaurant owner. Wants a menu page, reservations and Google reviews set up before the summer season.',
        'Has photos ready. Budget of 2,500 USD.']),
      ('Priya Nair', 'priya.nair@example.com', '+1 555 0107', 'contacted', ARRAY[
        'Massage studio. The current site is down, so it is urgent.',
        'Asked whether we can start this week. Paying a deposit is fine.']),

      ('Tom Avery', 'tom.avery@example.com', NULL, 'new', ARRAY[
        'Student project with no budget. Asked whether we build websites for free.']),
      ('Greg Sutton', 'greg.sutton@example.com', NULL, 'lost', ARRAY[
        'Replied: not interested, remove me from your list.']),
      ('Nina Kowalski', 'nina.kowalski@example.com', NULL, 'lost', ARRAY[
        'Signed with another agency last month.']),
      ('Ray Dalton', 'ray.dalton@example.com', NULL, 'contacted', ARRAY[
        'Wants a full online shop for 200 USD.',
        'Did not answer two follow-ups.']),
      ('Elena Petrova', 'elena.petrova@example.com', NULL, 'lost', ARRAY[
        'The business closed in November.']),
      ('Sam Whitaker', 'sam.whitaker@example.com', NULL, 'new', ARRAY[
        'Asked only for a link exchange for SEO.']),
      ('Carla Mendes', 'carla.mendes@example.com', NULL, 'lost', ARRAY[
        'Said maybe next year, no budget now.',
        'No reply since October.']),

      ('Julia Hartmann', 'julia.hartmann@example.com', NULL, 'contacted', ARRAY[
        'Florist. Interested in a new site but wants to compare three offers.',
        'Budget not stated.']),
      ('Ben Fischer', 'ben.fischer@example.com', '+1 555 0116', 'contacted', ARRAY[
        'Barber shop. Liked the demo site. Said he will talk to his business partner.']),
      ('Aisha Rahman', 'aisha.rahman@example.com', NULL, 'new', ARRAY[
        'Bakery. Asked about the price range. Her site is six years old.']),
      ('Peter Novak', 'peter.novak@example.com', NULL, 'new', ARRAY[
        'Plumber. Opened the email three times, no reply yet.']),
      ('Laura Jensen', 'laura.jensen@example.com', NULL, 'contacted', ARRAY[
        'Yoga studio. Wants a site, but only after she finds a new space. No date yet.']),
      ('Victor Lang', 'victor.lang@example.com', NULL, 'contacted', ARRAY[
        'Accountant with a working site. Curious about showing up in AI answers.',
        'Asked for one example of results.']),
      ('Megan Doyle', 'megan.doyle@example.com', '+1 555 0121', 'contacted', ARRAY[
        'Pet groomer. Budget around 800 USD, wants booking and a gallery.',
        'Will decide in two weeks.']),
      ('Oscar Lindgren', 'oscar.lindgren@example.com', NULL, 'new', ARRAY[
        'Carpenter. Met at a local fair and took a business card. Said to call in January.']),
      ('Rosa Delgado', 'rosa.delgado@example.com', NULL, 'contacted', ARRAY[
        'Cafe. Wants her Google Maps profile fixed first, a site later.',
        'Small budget, prefers to pay monthly.']),
      ('Henry Clarke', 'henry.clarke@example.com', NULL, 'contacted', ARRAY[
        'Optician. Asked for a quote. Head office must approve any spending.',
        'Approval takes two to three months.']),
      ('Irene Vogel', 'irene.vogel@example.com', NULL, 'new', ARRAY[
        'Tutoring. Replied to the first email: send more info.']),

      ('Adam Reed', 'adam.reed@example.com', NULL, 'new', ARRAY[]::text[]),
      ('Chloe Martin', 'chloe.martin@example.com', NULL, 'new', ARRAY[]::text[]),
      ('Felix Braun', 'felix.braun@example.com', NULL, 'contacted', ARRAY[]::text[]),
      ('Maya Singh', 'maya.singh@example.com', NULL, 'new', ARRAY[]::text[]),
      ('Jonas Berg', 'jonas.berg@example.com', NULL, 'lost', ARRAY[]::text[])
    ) AS t(name, email, phone, status, notes)
  LOOP
    -- Every lead starts as "new".
    INSERT INTO public.leads (name, email, phone, status, user_id)
    VALUES (r.name, r.email, r.phone, 'new', uid)
    RETURNING id INTO lid;

    -- Notes get one day between them, the last note is from today.
    FOR n IN SELECT body, ord FROM unnest(r.notes) WITH ORDINALITY AS u(body, ord)
    LOOP
      INSERT INTO public.lead_notes (lead_id, user_id, body, created_at)
      VALUES (lid, uid, n.body, now() - make_interval(days => (cardinality(r.notes) - n.ord)::int));
    END LOOP;

    -- Move the lead to its final status. The trigger writes the status history.
    IF r.status IN ('contacted', 'lost') THEN
      UPDATE public.leads SET status = 'contacted' WHERE id = lid;
    END IF;

    IF r.status = 'lost' THEN
      UPDATE public.leads SET status = 'lost' WHERE id = lid;
    END IF;
  END LOOP;
END $$;

-- To remove the sample data again (notes, history and scores go with the leads):
-- DELETE FROM public.leads WHERE email LIKE '%@example.com';
